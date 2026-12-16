import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';

// Grace period: check-in after 09:30 is marked late
const LATE_HOUR = 9;
const LATE_MINUTE = 30;

// @desc    Mark check-in (self)
// @route   POST /api/attendance/check-in
// @access  Private (all roles)
export const checkIn = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('No employee profile linked to this account');
    }

    const now = new Date();
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      employee: employee._id,
      date: dayStart
    });

    if (existing && existing.checkIn) {
      res.status(400);
      throw new Error('You have already checked in today');
    }

    let status = 'present';
    if (now.getHours() > LATE_HOUR || (now.getHours() === LATE_HOUR && now.getMinutes() > LATE_MINUTE)) {
      status = 'late';
    }

    let record = existing;
    if (record) {
      record.checkIn = now;
      record.status = status;
    } else {
      record = await Attendance.create({
        employee: employee._id,
        date: dayStart,
        checkIn: now,
        status
      });
    }
    await record.save();

    res.status(201).json({
      success: true,
      message: `Checked in successfully (${status})`,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark check-out (self)
// @route   POST /api/attendance/check-out
// @access  Private (all roles)
export const checkOut = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('No employee profile linked to this account');
    }

    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const record = await Attendance.findOne({
      employee: employee._id,
      date: dayStart
    });

    if (!record || !record.checkIn) {
      res.status(400);
      throw new Error('You have not checked in today');
    }

    if (record.checkOut) {
      res.status(400);
      throw new Error('You have already checked out today');
    }

    const now = new Date();
    record.checkOut = now;
    record.hoursWorked = Math.round(((now - record.checkIn) / (1000 * 60 * 60)) * 100) / 100;
    await record.save();

    res.json({
      success: true,
      message: 'Checked out successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Today's attendance (self + optional all for HR)
// @route   GET /api/attendance/today
// @access  Private
export const getTodayAttendance = async (req, res, next) => {
  try {
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const employee = await Employee.findOne({ user: req.user._id });

    // Personal record
    let myRecord = null;
    if (employee) {
      myRecord = await Attendance.findOne({ employee: employee._id, date: dayStart });
    }

    // Org-wide summary for privileged roles
    let summary = null;
    if (['admin', 'hr', 'manager'].includes(req.user.role)) {
      const [present, late, absent, onLeave, total] = await Promise.all([
        Attendance.countDocuments({ date: dayStart, status: 'present' }),
        Attendance.countDocuments({ date: dayStart, status: 'late' }),
        Attendance.countDocuments({ date: dayStart, status: 'absent' }),
        Attendance.countDocuments({ date: dayStart, status: 'leave' }),
        Employee.countDocuments({ employmentStatus: 'active' })
      ]);
      summary = { present, late, absent, onLeave, total };
    }

    res.json({
      success: true,
      message: 'Today attendance retrieved',
      data: { record: myRecord, summary }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    My attendance history
// @route   GET /api/attendance/me
// @access  Private
export const getMyAttendance = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('No employee profile linked to this account');
    }

    const { from, to, page = 1, limit = 10 } = req.query;
    const filter = { employee: employee._id };

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        filter.date.$lte = endDate;
      }
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      Attendance.find(filter).sort({ date: -1 }).skip(skip).limit(limitNum),
      Attendance.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Attendance retrieved',
      data: {
        records,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List attendance (HR/Admin: all, Manager: team)
// @route   GET /api/attendance
// @access  HR, Manager, Admin
export const listAttendance = async (req, res, next) => {
  try {
    const { employee: employeeId, status, from, to, date, page = 1, limit = 10 } = req.query;

    const filter = {};

    // Managers can only view their team
    if (req.user.role === 'manager') {
      const teamMembers = await Employee.find({ manager: { $ne: null } })
        .populate('manager', 'user')
        .select('_id manager user');
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      const teamIds = await Employee.find({ manager: managerEmployee?._id }).select('_id');
      filter.employee = { $in: teamIds.map((t) => t._id) };
      // If manager has no team, return empty
      if (teamIds.length === 0 && !employeeId) {
        return res.json({
          success: true,
          message: 'Attendance retrieved',
          data: { records: [], pagination: { page: 1, limit, total: 0, pages: 0 } }
        });
      }
    }

    if (employeeId && employeeId !== 'all') filter.employee = employeeId;
    if (status && status !== 'all') filter.status = status;

    if (date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);
      filter.date = { $gte: dayStart, $lte: dayEnd };
    } else if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        filter.date.$lte = endDate;
      }
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate({ path: 'employee', select: 'employeeId designation user department', populate: { path: 'user', select: 'name email' } })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limitNum),
      Attendance.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Attendance retrieved',
      data: {
        records,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/update attendance manually (HR)
// @route   POST /api/attendance
// @access  HR, Admin
export const createAttendance = async (req, res, next) => {
  try {
    const { employee: employeeId, date, checkIn, checkOut, status, notes } = req.body;

    if (!employeeId || !date) {
      res.status(400);
      throw new Error('Employee and date are required');
    }

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    const record = await Attendance.findOneAndUpdate(
      { employee: employeeId, date: dayStart },
      {
        $set: {
          checkIn: checkIn ? new Date(checkIn) : null,
          checkOut: checkOut ? new Date(checkOut) : null,
          status: status || 'present',
          notes: notes || ''
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  HR, Admin
export const updateAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Attendance record not found');
    }

    const { checkIn, checkOut, status, notes } = req.body;

    if (checkIn !== undefined) record.checkIn = checkIn ? new Date(checkIn) : null;
    if (checkOut !== undefined) record.checkOut = checkOut ? new Date(checkOut) : null;
    if (status !== undefined) record.status = status;
    if (notes !== undefined) record.notes = notes;

    if (record.checkIn && record.checkOut) {
      record.hoursWorked = Math.round(((record.checkOut - record.checkIn) / (1000 * 60 * 60)) * 100) / 100;
    }

    await record.save();

    res.json({
      success: true,
      message: 'Attendance updated successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};
