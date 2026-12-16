import Employee from '../models/Employee.js';

// @desc    Employee directory (all active employees, lightweight fields)
// @route   GET /api/directory
// @access  Private
export const getDirectory = async (req, res, next) => {
  try {
    const { search, department, page = 1, limit = 12 } = req.query;

    const filter = { employmentStatus: 'active' };
    if (department && department !== 'all') filter.department = department;

    if (search) {
      const orConditions = [
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } }
      ];
      const User = (await import('../models/User.js')).default;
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

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate('user', 'name email')
        .populate('department', 'name')
        .select('employeeId designation avatar phone department user dateOfJoining')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Directory retrieved',
      data: {
        employees,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};
