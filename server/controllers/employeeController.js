import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';
import Payroll from '../models/Payroll.js';

// Generate next employee ID: EMP-0001
const generateEmployeeId = async () => {
  const last = await Employee.findOne().sort({ createdAt: -1 }).select('employeeId');
  if (!last || !last.employeeId) return 'EMP-0001';
  const num = parseInt(last.employeeId.replace(/\D/g, ''), 10) || 0;
  return `EMP-${String(num + 1).padStart(4, '0')}`;
};

// @desc    List employees (search/filter/pagination)
// @route   GET /api/employees
// @access  HR, Manager, Admin (Employee: own only handled client-side via /me)
export const listEmployees = async (req, res, next) => {
  try {
    const { search, department, status, page = 1, limit = 10, sort = 'createdAt' } = req.query;

    const filter = {};
    if (department && department !== 'all') filter.department = department;
    if (status && status !== 'all') filter.employmentStatus = status;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Search matches employee fields OR the linked user's name/email
    if (search) {
      const orConditions = [
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];

      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');

      if (users.length > 0) {
        orConditions.push({ user: { $in: users.map((u) => u._id) } });
      }
      filter.$or = orConditions;
    }

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate('user', 'name email role isActive')
        .populate('department', 'name')
        .populate('manager', 'employeeId')
        .sort(sort === 'name' ? { createdAt: 1 } : { [sort]: -1 })
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Employees retrieved successfully',
      data: {
        employees,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single employee with summary
// @route   GET /api/employees/:id
// @access  HR, Manager (team), Admin, Self
export const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('user', 'name email role isActive lastLogin createdAt')
      .populate('department', 'name')
      .populate('manager', 'employeeId designation user');

    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    res.json({
      success: true,
      message: 'Employee retrieved successfully',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create employee (creates User + Employee)
// @route   POST /api/employees
// @access  HR, Admin
export const createEmployee = async (req, res, next) => {
  try {
    const {
      name, email, password,
      designation, department, manager, dateOfJoining,
      employmentStatus, dateOfBirth, gender, phone, address,
      baseSalary, currency, emergencyContact
    } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email and password are required');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('A user with this email already exists');
    }

    const employeeId = await generateEmployeeId();

    const user = await User.create({
      name,
      email,
      password,
      role: req.body.role || 'employee'
    });

    const employee = await Employee.create({
      user: user._id,
      employeeId,
      designation: designation || '',
      department: department || null,
      manager: manager || null,
      dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : new Date(),
      employmentStatus: employmentStatus || 'active',
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      gender: gender || '',
      phone: phone || '',
      address: address || '',
      baseSalary: baseSalary || 0,
      currency: currency || 'USD',
      emergencyContact: emergencyContact || {}
    });

    const populated = await employee
      .populate([
        { path: 'user', select: 'name email role' },
        { path: 'department', select: 'name' },
        { path: 'manager', select: 'employeeId' }
      ]);

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  HR, Admin
export const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    const {
      name, email, designation, department, manager, dateOfJoining,
      employmentStatus, dateOfBirth, gender, phone, address,
      baseSalary, currency, emergencyContact, role
    } = req.body;

    // Update linked user fields
    if (name || email || role) {
      const user = await User.findById(employee.user);
      if (user) {
        if (name) user.name = name;
        if (email && email !== user.email) {
          const emailTaken = await User.findOne({ email, _id: { $ne: user._id } });
          if (emailTaken) {
            res.status(400);
            throw new Error('Email is already in use');
          }
          user.email = email;
        }
        if (role) user.role = role;
        await user.save({ validateBeforeSave: false });
      }
    }

    if (designation !== undefined) employee.designation = designation;
    if (department !== undefined) employee.department = department || null;
    if (manager !== undefined) employee.manager = manager || null;
    if (dateOfJoining !== undefined) employee.dateOfJoining = dateOfJoining ? new Date(dateOfJoining) : null;
    if (employmentStatus !== undefined) employee.employmentStatus = employmentStatus;
    if (dateOfBirth !== undefined) employee.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    if (gender !== undefined) employee.gender = gender;
    if (phone !== undefined) employee.phone = phone;
    if (address !== undefined) employee.address = address;
    if (baseSalary !== undefined) employee.baseSalary = baseSalary;
    if (currency !== undefined) employee.currency = currency;
    if (emergencyContact !== undefined) employee.emergencyContact = emergencyContact;

    await employee.save();

    const populated = await Employee.findById(employee._id)
      .populate('user', 'name email role')
      .populate('department', 'name')
      .populate('manager', 'employeeId');

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee and linked user
// @route   DELETE /api/employees/:id
// @access  HR, Admin
export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    await Promise.all([
      User.deleteOne({ _id: employee.user }),
      Attendance.deleteMany({ employee: employee._id }),
      Leave.deleteMany({ employee: employee._id }),
      Payroll.deleteMany({ employee: employee._id }),
      employee.deleteOne()
    ]);

    res.json({
      success: true,
      message: 'Employee deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee profile for the logged-in user
// @route   GET /api/employees/me
// @access  Private
export const getMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id })
      .populate('user', 'name email role lastLogin')
      .populate('department', 'name')
      .populate('manager', 'employeeId designation');

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload avatar
// @route   POST /api/employees/:id/avatar
// @access  HR, Admin, Self
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('No file uploaded');
    }

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    employee.avatar = `/uploads/${req.file.filename}`;
    await employee.save();

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: { avatar: employee.avatar }
    });
  } catch (error) {
    next(error);
  }
};
