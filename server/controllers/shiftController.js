import { Shift, ShiftAssignment } from '../models/Shift.js';
import Employee from '../models/Employee.js';

// @desc    List shifts
// @route   GET /api/shifts
// @access  Private
export const listShifts = async (req, res, next) => {
  try {
    const shifts = await Shift.find().sort({ name: 1 });

    const assignments = await ShiftAssignment.find()
      .populate({ path: 'employee', select: 'employeeId designation user', populate: { path: 'user', select: 'name email' } })
      .populate('shift', 'name startTime endTime')
      .populate('assignedBy', 'name')
      .sort({ startDate: -1 });

    res.json({
      success: true,
      message: 'Shifts retrieved',
      data: { shifts, assignments }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create shift
// @route   POST /api/shifts
// @access  HR, Manager, Admin
export const createShift = async (req, res, next) => {
  try {
    const { name, startTime, endTime, workDays, description } = req.body;

    if (!name || !startTime || !endTime) {
      res.status(400);
      throw new Error('Name, start time and end time are required');
    }

    const exists = await Shift.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (exists) {
      res.status(400);
      throw new Error('A shift with this name already exists');
    }

    const shift = await Shift.create({
      name,
      startTime,
      endTime,
      workDays: workDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'Shift created successfully',
      data: shift
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shift
// @route   PUT /api/shifts/:id
// @access  HR, Admin
export const updateShift = async (req, res, next) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      res.status(404);
      throw new Error('Shift not found');
    }

    const { name, startTime, endTime, workDays, description } = req.body;
    if (name) shift.name = name;
    if (startTime) shift.startTime = startTime;
    if (endTime) shift.endTime = endTime;
    if (workDays) shift.workDays = workDays;
    if (description !== undefined) shift.description = description;

    await shift.save();

    res.json({
      success: true,
      message: 'Shift updated successfully',
      data: shift
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete shift
// @route   DELETE /api/shifts/:id
// @access  HR, Admin
export const deleteShift = async (req, res, next) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      res.status(404);
      throw new Error('Shift not found');
    }

    await ShiftAssignment.deleteMany({ shift: shift._id });
    await shift.deleteOne();

    res.json({
      success: true,
      message: 'Shift deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign shift to employee
// @route   POST /api/shifts/assign
// @access  HR, Manager, Admin
export const assignShift = async (req, res, next) => {
  try {
    const { employee: employeeId, shift: shiftId, startDate, endDate } = req.body;

    if (!employeeId || !shiftId || !startDate) {
      res.status(400);
      throw new Error('Employee, shift and start date are required');
    }

    const [employee, shift] = await Promise.all([
      Employee.findById(employeeId),
      Shift.findById(shiftId)
    ]);

    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }
    if (!shift) {
      res.status(404);
      throw new Error('Shift not found');
    }

    // End any currently active assignment for this employee
    await ShiftAssignment.updateMany(
      { employee: employeeId, endDate: null },
      { endDate: new Date(startDate) }
    );

    const assignment = await ShiftAssignment.create({
      employee: employeeId,
      shift: shiftId,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      assignedBy: req.user._id
    });

    const populated = await ShiftAssignment.findById(assignment._id)
      .populate({ path: 'employee', select: 'employeeId user', populate: { path: 'user', select: 'name' } })
      .populate('shift', 'name startTime endTime');

    res.status(201).json({
      success: true,
      message: 'Shift assigned successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove shift assignment
// @route   DELETE /api/shifts/assignments/:id
// @access  HR, Admin
export const removeAssignment = async (req, res, next) => {
  try {
    const assignment = await ShiftAssignment.findById(req.params.id);
    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    await assignment.deleteOne();

    res.json({
      success: true,
      message: 'Shift assignment removed',
      data: null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    My current shift
// @route   GET /api/shifts/me
// @access  Private
export const getMyShift = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.json({ success: true, message: 'Shift retrieved', data: null });
    }

    const assignment = await ShiftAssignment.findOne({
      employee: employee._id,
      $or: [{ endDate: null }, { endDate: { $gte: new Date() } }],
      startDate: { $lte: new Date() }
    })
      .populate('shift')
      .sort({ startDate: -1 });

    res.json({
      success: true,
      message: 'Shift retrieved',
      data: assignment ? assignment.shift : null
    });
  } catch (error) {
    next(error);
  }
};
