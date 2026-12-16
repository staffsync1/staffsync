import Payroll from '../models/Payroll.js';
import Employee from '../models/Employee.js';
import { computePayroll } from '../utils/calculations.js';
import { createNotification } from '../utils/notify.js';

// @desc    List payroll records (HR/Admin)
// @route   GET /api/payroll
// @access  HR, Admin
export const listPayroll = async (req, res, next) => {
  try {
    const { month, year, status, employee: employeeId, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (status && status !== 'all') filter.status = status;
    if (employeeId && employeeId !== 'all') filter.employee = employeeId;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      Payroll.find(filter)
        .populate({ path: 'employee', select: 'employeeId designation user currency', populate: { path: 'user', select: 'name email' } })
        .sort({ year: -1, month: -1 })
        .skip(skip)
        .limit(limitNum),
      Payroll.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Payroll retrieved',
      data: {
        records,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    My salary records
// @route   GET /api/payroll/me
// @access  Private
export const getMyPayroll = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.json({
        success: true,
        message: 'Payroll retrieved',
        data: { records: [] }
      });
    }

    const { year } = req.query;
    const filter = { employee: employee._id };
    if (year) filter.year = parseInt(year);

    const records = await Payroll.find(filter)
      .sort({ year: -1, month: -1 })
      .populate({ path: 'employee', select: 'employeeId designation user currency', populate: { path: 'user', select: 'name email' } });

    res.json({
      success: true,
      message: 'Payroll retrieved',
      data: { records }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single payroll record
// @route   GET /api/payroll/:id
// @access  HR, Admin, Self
export const getPayroll = async (req, res, next) => {
  try {
    const record = await Payroll.findById(req.params.id)
      .populate({ path: 'employee', select: 'employeeId designation user currency', populate: { path: 'user', select: 'name email role' } });

    if (!record) {
      res.status(404);
      throw new Error('Payroll record not found');
    }

    // Employees may only view their own payslips
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (record.employee?._id?.toString() !== employee?._id?.toString()) {
        res.status(403);
        throw new Error('You can only view your own salary records');
      }
    }

    res.json({
      success: true,
      message: 'Payroll record retrieved',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate payroll record
// @route   POST /api/payroll
// @access  HR, Admin
export const createPayroll = async (req, res, next) => {
  try {
    const { employee: employeeId, month, year, baseSalary, allowances, bonuses, deductions, paymentMethod, currency } = req.body;

    if (!employeeId || !month || !year) {
      res.status(400);
      throw new Error('Employee, month and year are required');
    }

    const employee = await Employee.findById(employeeId).populate('user', 'name email');
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    const exists = await Payroll.findOne({ employee: employeeId, month: Number(month), year: Number(year) });
    if (exists) {
      res.status(400);
      throw new Error(`Payroll for ${month}/${year} already exists for this employee`);
    }

    const base = baseSalary !== undefined ? Number(baseSalary) : employee.baseSalary;
    const { grossPay, totalDeductions, netPay } = computePayroll({
      baseSalary: base,
      allowances,
      bonuses,
      deductions
    });

    const record = await Payroll.create({
      employee: employeeId,
      month: Number(month),
      year: Number(year),
      baseSalary: base,
      allowances: allowances || [],
      bonuses: bonuses || [],
      deductions: deductions || [],
      grossPay,
      totalDeductions,
      netPay,
      paymentMethod: paymentMethod || 'Bank Transfer',
      currency: currency || employee.currency || 'USD'
    });

    const populated = await Payroll.findById(record._id)
      .populate({ path: 'employee', select: 'employeeId user', populate: { path: 'user', select: 'name email' } });

    res.status(201).json({
      success: true,
      message: 'Payroll record generated successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payroll record
// @route   PUT /api/payroll/:id
// @access  HR, Admin
export const updatePayroll = async (req, res, next) => {
  try {
    const record = await Payroll.findById(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Payroll record not found');
    }

    if (record.status === 'paid') {
      res.status(400);
      throw new Error('Paid payroll records cannot be edited');
    }

    const { baseSalary, allowances, bonuses, deductions, paymentMethod, currency } = req.body;

    if (baseSalary !== undefined) record.baseSalary = Number(baseSalary);
    if (allowances !== undefined) record.allowances = allowances;
    if (bonuses !== undefined) record.bonuses = bonuses;
    if (deductions !== undefined) record.deductions = deductions;
    if (paymentMethod !== undefined) record.paymentMethod = paymentMethod;
    if (currency !== undefined) record.currency = currency;

    const { grossPay, totalDeductions, netPay } = computePayroll(record);
    record.grossPay = grossPay;
    record.totalDeductions = totalDeductions;
    record.netPay = netPay;

    await record.save();

    res.json({
      success: true,
      message: 'Payroll record updated successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payroll status (draft → processed → paid)
// @route   PUT /api/payroll/:id/status
// @access  HR, Admin
export const updatePayrollStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['draft', 'processed', 'paid'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status');
    }

    const record = await Payroll.findById(req.params.id)
      .populate({ path: 'employee', select: 'user', populate: { path: 'user', select: '_id name' } });

    if (!record) {
      res.status(404);
      throw new Error('Payroll record not found');
    }

    record.status = status;
    if (status === 'paid') {
      record.paidOn = new Date();
    }
    await record.save();

    // Notify employee when payroll is published/paid
    if (status === 'paid' && record.employee?.user?._id) {
      await createNotification(record.employee.user._id, {
        title: 'Salary Credited',
        message: `Your salary for ${record.month}/${record.year} (${record.currency} ${record.netPay.toLocaleString()}) has been paid`,
        type: 'payroll',
        link: '/payroll/me'
      });
    } else if (status === 'processed' && record.employee?.user?._id) {
      await createNotification(record.employee.user._id, {
        title: 'Payslip Ready',
        message: `Your payslip for ${record.month}/${record.year} is now available`,
        type: 'payroll',
        link: '/payroll/me'
      });
    }

    res.json({
      success: true,
      message: `Payroll marked as ${status}`,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Payroll summary for a month/year
// @route   GET /api/payroll/summary
// @access  HR, Admin
export const getPayrollSummary = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const match = {};
    if (month) match.month = parseInt(month);
    if (year) match.year = parseInt(year);

    const summary = await Payroll.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          totalGross: { $sum: '$grossPay' },
          totalDeductions: { $sum: '$totalDeductions' },
          totalNet: { $sum: '$netPay' },
          paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
          pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } }
        }
      }
    ]);

    const byMonth = await Payroll.aggregate([
      { $match: year ? { year: parseInt(year) } : {} },
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          totalNet: { $sum: '$netPay' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      message: 'Payroll summary retrieved',
      data: {
        current: summary.length > 0 ? summary[0] : { totalRecords: 0, totalGross: 0, totalDeductions: 0, totalNet: 0, paidCount: 0, pendingCount: 0 },
        byMonth
      }
    });
  } catch (error) {
    next(error);
  }
};
