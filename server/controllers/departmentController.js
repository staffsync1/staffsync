import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

// @desc    List departments with employee counts
// @route   GET /api/departments
// @access  Private (all roles)
export const listDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find()
      .populate('head', 'employeeId designation')
      .populate('employeeCount')
      .sort({ name: 1 });

    res.json({
      success: true,
      message: 'Departments retrieved successfully',
      data: departments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Private
export const getDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('head', 'employeeId designation user')
      .populate('employeeCount');

    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    const employees = await Employee.find({ department: department._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Department retrieved successfully',
      data: { ...department.toObject(), employees }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create department
// @route   POST /api/departments
// @access  HR, Admin
export const createDepartment = async (req, res, next) => {
  try {
    const { name, description, head } = req.body;

    if (!name) {
      res.status(400);
      throw new Error('Department name is required');
    }

    const exists = await Department.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (exists) {
      res.status(400);
      throw new Error('Department already exists');
    }

    const department = await Department.create({
      name,
      description: description || '',
      head: head || null
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  HR, Admin
export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    const { name, description, head } = req.body;

    if (name && name !== department.name) {
      const exists = await Department.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: department._id }
      });
      if (exists) {
        res.status(400);
        throw new Error('Department name already in use');
      }
      department.name = name;
    }
    if (description !== undefined) department.description = description;
    if (head !== undefined) department.head = head || null;

    await department.save();

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: await Department.findById(department._id).populate('head', 'employeeId designation')
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  HR, Admin
export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    // Unassign employees from this department instead of deleting them
    await Employee.updateMany({ department: department._id }, { department: null });
    await department.deleteOne();

    res.json({
      success: true,
      message: 'Department deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign / unassign employees to department
// @route   PUT /api/departments/:id/assign
// @access  HR, Admin
export const assignEmployees = async (req, res, next) => {
  try {
    const { employeeIds = [], remove = false } = req.body;

    const department = await Department.findById(req.params.id);
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    if (remove) {
      await Employee.updateMany(
        { _id: { $in: employeeIds } },
        { department: null }
      );
    } else {
      await Employee.updateMany(
        { _id: { $in: employeeIds } },
        { department: department._id }
      );
    }

    const count = await Employee.countDocuments({ department: department._id });

    res.json({
      success: true,
      message: remove ? 'Employees removed from department' : 'Employees assigned to department',
      data: { departmentId: department._id, employeeCount: count }
    });
  } catch (error) {
    next(error);
  }
};
