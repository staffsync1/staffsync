import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { countDays } from '../utils/calculations.js';
import { createNotification } from '../utils/notify.js';

// Default leave entitlements per year (in days)
export const LEAVE_ENTITLEMENTS = {
  casual: 10,
  sick: 12,
  annual: 15,
  unpaid: 30,
  maternity: 90,
  paternity: 15
};

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private
export const applyLeave = async (req, res, next) => {
  try {
    const { type, fromDate, toDate, reason } = req.body;

    if (!type || !fromDate || !toDate || !reason) {
      res.status(400);
      throw new Error('Type, from date, to date and reason are required');
    }

    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('No employee profile linked to this account');
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (to < from) {
      res.status(400);
      throw new Error('To date must be on or after from date');
    }

    if (from < new Date().setHours(0, 0, 0, 0)) {
      res.status(400);
      throw new Error('Cannot apply for leave in the past');
    }

    const days = countDays(from, to);

    // Overlapping leave check
    const overlap = await Leave.findOne({
      employee: employee._id,
      status: { $in: ['pending', 'approved'] },
      fromDate: { $lte: to },
      toDate: { $gte: from }
    });
    if (overlap) {
      res.status(400);
      throw new Error('You already have a leave request overlapping these dates');
    }

    // Balance check (non-unpaid types)
    if (type !== 'unpaid') {
      const year = from.getFullYear();
      const used = await Leave.aggregate([
        {
          $match: {
            employee: employee._id,
            type,
            status: { $in: ['approved', 'pending'] },
            fromDate: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) }
          }
        },
        { $group: { _id: null, total: { $sum: '$days' } } }
      ]);
      const taken = used.length > 0 ? used[0].total : 0;
      const entitled = LEAVE_ENTITLEMENTS[type] || 0;

      if (taken + days > entitled) {
        res.status(400);
        throw new Error(`Insufficient ${type} leave balance. Remaining: ${Math.max(0, entitled - taken)} day(s), requested: ${days} day(s)`);
      }
    }

    const leave = await Leave.create({
      employee: employee._id,
      type,
      fromDate: from,
      toDate: to,
      days,
      reason
    });

    // Notify HR + Admin
    const approvers = await User.find({ role: { $in: ['hr', 'admin'] }, isActive: true }).select('_id');
    await createNotification(approvers, {
      title: 'New Leave Request',
      message: `${req.user.name} applied for ${days} day(s) of ${type} leave (${from.toDateString()} → ${to.toDateString()})`,
      type: 'leave',
      link: '/leave/approvals'
    });

    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    My leave applications
// @route   GET /api/leaves/me
// @access  Private
export const getMyLeaves = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.json({
        success: true,
        message: 'Leaves retrieved',
        data: { leaves: [], balances: {} }
      });
    }

    const { status, type } = req.query;
    const filter = { employee: employee._id };
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.type = type;

    const leaves = await Leave.find(filter)
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    // Compute balances for current year
    const year = new Date().getFullYear();
    const approved = await Leave.aggregate([
      {
        $match: {
          employee: employee._id,
          status: 'approved',
          fromDate: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) }
        }
      },
      { $group: { _id: '$type', total: { $sum: '$days' } } }
    ]);

    const usedByType = {};
    approved.forEach((a) => { usedByType[a._id] = a.total; });

    const balances = Object.entries(LEAVE_ENTITLEMENTS).map(([leaveType, entitled]) => ({
      type: leaveType,
      entitled,
      used: usedByType[leaveType] || 0,
      remaining: entitled - (usedByType[leaveType] || 0)
    }));

    res.json({
      success: true,
      message: 'Leaves retrieved',
      data: { leaves, balances }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List leave requests (HR/Admin: all, Manager: team)
// @route   GET /api/leaves
// @access  HR, Manager, Admin
export const listLeaves = async (req, res, next) => {
  try {
    const { status, type, employee: employeeId, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.type = type;

    if (req.user.role === 'manager') {
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      const teamIds = managerEmployee
        ? (await Employee.find({ manager: managerEmployee._id }).select('_id')).map((t) => t._id)
        : [];
      filter.employee = { $in: teamIds };
    } else if (employeeId && employeeId !== 'all') {
      filter.employee = employeeId;
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [leaves, total] = await Promise.all([
      Leave.find(filter)
        .populate({ path: 'employee', select: 'employeeId designation user', populate: { path: 'user', select: 'name email' } })
        .populate('reviewedBy', 'name role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Leave.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Leaves retrieved',
      data: {
        leaves,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Pending leave approvals
// @route   GET /api/leaves/pending
// @access  HR, Manager, Admin
export const getPendingLeaves = async (req, res, next) => {
  req.query.status = 'pending';
  return listLeaves(req, res, next);
};

// @desc    Approve leave
// @route   PUT /api/leaves/:id/approve
// @access  HR, Manager (team), Admin
export const approveLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id).populate('employee', 'employeeId user manager');
    if (!leave) {
      res.status(404);
      throw new Error('Leave request not found');
    }

    if (leave.status !== 'pending') {
      res.status(400);
      throw new Error(`Leave request is already ${leave.status}`);
    }

    // Managers can only approve their team's leaves
    if (req.user.role === 'manager') {
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      const isTeamMember = leave.employee?.manager?.toString() === managerEmployee?._id?.toString();
      if (!isTeamMember) {
        res.status(403);
        throw new Error('You can only approve leave requests for your team');
      }
    }

    leave.status = 'approved';
    leave.reviewedBy = req.user._id;
    leave.reviewComment = req.body.comment || '';
    await leave.save();

    await createNotification(leave.employee.user, {
      title: 'Leave Approved',
      message: `Your ${leave.type} leave (${leave.days} day(s)) has been approved`,
      type: 'leave',
      link: '/leave'
    });

    res.json({
      success: true,
      message: 'Leave approved successfully',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject leave
// @route   PUT /api/leaves/:id/reject
// @access  HR, Manager (team), Admin
export const rejectLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id).populate('employee', 'employeeId user manager');
    if (!leave) {
      res.status(404);
      throw new Error('Leave request not found');
    }

    if (leave.status !== 'pending') {
      res.status(400);
      throw new Error(`Leave request is already ${leave.status}`);
    }

    if (req.user.role === 'manager') {
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      if (leave.employee?.manager?.toString() !== managerEmployee?._id?.toString()) {
        res.status(403);
        throw new Error('You can only reject leave requests for your team');
      }
    }

    if (!req.body.comment) {
      res.status(400);
      throw new Error('A comment is required when rejecting a leave request');
    }

    leave.status = 'rejected';
    leave.reviewedBy = req.user._id;
    leave.reviewComment = req.body.comment;
    await leave.save();

    await createNotification(leave.employee.user, {
      title: 'Leave Rejected',
      message: `Your ${leave.type} leave request was rejected: ${req.body.comment}`,
      type: 'leave',
      link: '/leave'
    });

    res.json({
      success: true,
      message: 'Leave rejected successfully',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own pending leave
// @route   PUT /api/leaves/:id/cancel
// @access  Private (owner)
export const cancelLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      res.status(404);
      throw new Error('Leave request not found');
    }

    const employee = await Employee.findOne({ user: req.user._id });
    if (leave.employee.toString() !== employee?._id?.toString()) {
      res.status(403);
      throw new Error('You can only cancel your own leave requests');
    }

    if (leave.status !== 'pending') {
      res.status(400);
      throw new Error(`Cannot cancel a leave request that is ${leave.status}`);
    }

    leave.status = 'cancelled';
    await leave.save();

    res.json({
      success: true,
      message: 'Leave request cancelled',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave balances for a specific employee (HR view)
// @route   GET /api/leave-balances/:employeeId
// @access  HR, Admin, Self
export const getLeaveBalances = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const { year = new Date().getFullYear() } = req.query;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    const approved = await Leave.aggregate([
      {
        $match: {
          employee: employee._id,
          status: 'approved',
          fromDate: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${Number(year) + 1}-01-01`) }
        }
      },
      { $group: { _id: '$type', total: { $sum: '$days' } } }
    ]);

    const usedByType = {};
    approved.forEach((a) => { usedByType[a._id] = a.total; });

    const balances = Object.entries(LEAVE_ENTITLEMENTS).map(([type, entitled]) => ({
      type,
      entitled,
      used: usedByType[type] || 0,
      remaining: entitled - (usedByType[type] || 0)
    }));

    res.json({
      success: true,
      message: 'Leave balances retrieved',
      data: balances
    });
  } catch (error) {
    next(error);
  }
};
