import User from '../models/User.js';
import Employee from '../models/Employee.js';
import { ROLES } from '../models/User.js';

// @desc    List all users
// @route   GET /api/users
// @access  Admin
export const listUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 10, isActive } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive === 'true') filter.isActive = true;
    if (isActive === 'false') filter.isActive = false;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: {
        users,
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

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const employee = await Employee.findOne({ user: user._id })
      .populate('department', 'name')
      .populate('manager', 'employeeId designation');

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: { user, employee }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a user's role
// @route   PUT /api/users/:id/role
// @access  Admin
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!ROLES.includes(role)) {
      res.status(400);
      throw new Error(`Invalid role. Must be one of: ${ROLES.join(', ')}`);
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent admin from demoting themselves
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      res.status(400);
      throw new Error('You cannot change your own role');
    }

    user.role = role;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate / deactivate a user
// @route   PUT /api/users/:id/status
// @access  Admin
export const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      res.status(400);
      throw new Error('isActive must be a boolean');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString() && !isActive) {
      res.status(400);
      throw new Error('You cannot deactivate your own account');
    }

    user.isActive = isActive;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `Account ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { _id: user._id, name: user.name, isActive: user.isActive }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user and linked employee record
// @route   DELETE /api/users/:id
// @access  Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own account');
    }

    await Employee.deleteOne({ user: user._id });
    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};
