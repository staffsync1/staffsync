import User from '../models/User.js';
import Employee from '../models/Employee.js';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';


export const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'employee' // self-registration always creates an employee
    });

    if (user) {
      // Create the Employee profile too. Check-in, leave requests, payslips and the
      // directory all key off this record, so without it the account could log in
      // but not actually use the app.
      const existing = await Employee.find({}).select('employeeId').lean();
      const maxSeq = existing.reduce((max, e) => {
        const n = parseInt(String(e.employeeId).replace(/\D/g, ''), 10);
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 0);

      await Employee.create({
        user: user._id,
        employeeId: `EMP-${String(maxSeq + 1).padStart(4, '0')}`,
        designation: 'Team Member',
        dateOfJoining: new Date(),
        employmentStatus: 'active',
      });

      res.status(201).json({
        success: true,
        message: 'Registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};


export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      if (!user.isActive) {
        res.status(403);
        throw new Error('Account is deactivated. Contact your administrator.');
      }

      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own profile (name, phone, address etc. on linked employee)
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, designation, dateOfBirth, gender, emergencyContact } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (name) user.name = name;
    await user.save({ validateBeforeSave: false });

    // Update linked employee profile fields if present
    const employee = await Employee.findOne({ user: user._id });
    if (employee) {
      if (phone !== undefined) employee.phone = phone;
      if (address !== undefined) employee.address = address;
      if (designation !== undefined) employee.designation = designation;
      if (dateOfBirth !== undefined) employee.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
      if (gender !== undefined) employee.gender = gender;
      if (emergencyContact !== undefined) employee.emergencyContact = emergencyContact;
      await employee.save();
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change own password
// @route   PUT /api/auth/password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Please provide current and new password');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    const user = await User.findById(req.user._id);

    if (!(await user.comparePassword(currentPassword))) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};
