import mongoose from 'mongoose';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';
import Payroll from '../models/Payroll.js';
import PerformanceReview from '../models/PerformanceReview.js';
import Department from '../models/Department.js';
import User from '../models/User.js';

// @desc    Role-aware dashboard statistics
// @route   GET /api/stats/dashboard
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const role = req.user.role;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const employee = await Employee.findOne({ user: req.user._id });

    // ---------- Personal stats (all roles) ----------
    const personal = {};
    if (employee) {
      const [myToday, pendingLeaves, approvedLeaveDays, myReviews, currentShift] = await Promise.all([
        Attendance.findOne({ employee: employee._id, date: today }),
        Leave.countDocuments({ employee: employee._id, status: 'pending' }),
        Leave.aggregate([
          { $match: { employee: employee._id, status: 'approved', fromDate: { $gte: new Date(`${today.getFullYear()}-01-01`) } } },
          { $group: { _id: null, total: { $sum: '$days' } } }
        ]),
        PerformanceReview.countDocuments({ employee: employee._id, status: { $ne: 'draft' } }),
        null
      ]);

      personal.attendanceToday = myToday;
      personal.pendingLeaves = pendingLeaves;
      personal.leaveDaysTaken = approvedLeaveDays.length > 0 ? approvedLeaveDays[0].total : 0;
      personal.reviews = myReviews;
      personal.checkInStatus = myToday?.checkIn
        ? (myToday.checkOut ? 'checked-out' : 'checked-in')
        : 'not-checked-in';
    }

    // ---------- Org stats (HR/Admin) ----------
    const org = {};
    if (['admin', 'hr'].includes(role)) {
      const [
        totalEmployees,
        activeEmployees,
        presentToday,
        lateToday,
        pendingLeaveReqs,
        departmentCount,
        payrollThisMonth,
        recentReviews
      ] = await Promise.all([
        Employee.countDocuments(),
        Employee.countDocuments({ employmentStatus: 'active' }),
        Attendance.countDocuments({ date: today, status: { $in: ['present', 'late'] } }),
        Attendance.countDocuments({ date: today, status: 'late' }),
        Leave.countDocuments({ status: 'pending' }),
        Department.countDocuments(),
        Payroll.aggregate([
          { $match: { month: today.getMonth() + 1, year: today.getFullYear() } },
          { $group: { _id: null, totalNet: { $sum: '$netPay' }, count: { $sum: 1 } } }
        ]),
        PerformanceReview.countDocuments({ createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } })
      ]);

      const departmentBreakdown = await Employee.aggregate([
        { $match: { employmentStatus: 'active' } },
        {
          $lookup: {
            from: 'departments',
            localField: 'department',
            foreignField: '_id',
            as: 'dept'
          }
        },
        { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
        { $group: { _id: '$dept.name', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      const leaveByStatus = await Leave.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const attendanceTrend = await Attendance.aggregate([
        { $match: { date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
            late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      org.totalEmployees = totalEmployees;
      org.activeEmployees = activeEmployees;
      org.presentToday = presentToday;
      org.lateToday = lateToday;
      org.pendingLeaves = pendingLeaveReqs;
      org.departmentCount = departmentCount;
      org.payrollThisMonth = payrollThisMonth.length > 0 ? payrollThisMonth[0] : { totalNet: 0, count: 0 };
      org.recentReviews = recentReviews;
      org.departmentBreakdown = departmentBreakdown;
      org.leaveByStatus = leaveByStatus;
      org.attendanceTrend = attendanceTrend;
    }

    // ---------- Team stats (Manager) ----------
    const team = {};
    if (role === 'manager' && employee) {
      const teamMembers = await Employee.find({ manager: employee._id }).select('_id');
      const teamIds = teamMembers.map((t) => t._id);

      const [teamSize, teamPresentToday, pendingTeamLeaves, teamReviews] = await Promise.all([
        teamMembers.length,
        Attendance.countDocuments({ date: today, employee: { $in: teamIds }, status: { $in: ['present', 'late'] } }),
        Leave.countDocuments({ status: 'pending', employee: { $in: teamIds } }),
        PerformanceReview.countDocuments({ employee: { $in: teamIds } })
      ]);

      team.teamSize = teamSize;
      team.presentToday = teamPresentToday;
      team.pendingLeaves = pendingTeamLeaves;
      team.reviews = teamReviews;

      // Recent team activity
      team.recentLeaves = await Leave.find({ employee: { $in: teamIds } })
        .populate({ path: 'employee', select: 'employeeId user', populate: { path: 'user', select: 'name' } })
        .sort({ createdAt: -1 })
        .limit(5);
    }

    res.json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: { role, personal, org, team }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Report data by type
// @route   GET /api/stats/reports/:type
// @access  HR, Manager, Admin
export const getReport = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { from, to, department } = req.query;

    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) {
      const endDate = new Date(to);
      endDate.setHours(23, 59, 59, 999);
      dateFilter.$lte = endDate;
    }
    const hasDateRange = from || to;

    let data = null;

    switch (type) {
      case 'headcount': {
        const match = {};
        if (department && department !== 'all') match.department = new mongoose.Types.ObjectId(department);

        data = await Employee.aggregate([
          { $match: match },
          {
            $lookup: {
              from: 'departments',
              localField: 'department',
              foreignField: '_id',
              as: 'dept'
            }
          },
          { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: { department: '$dept.name', status: '$employmentStatus' },
              count: { $sum: 1 }
            }
          },
          { $sort: { '_id.department': 1 } }
        ]);
        break;
      }

      case 'attendance': {
        const pipeline = [];
        const match = {};
        if (hasDateRange) match.date = dateFilter;
        if (Object.keys(match).length > 0) pipeline.push({ $match: match });

        if (department && department !== 'all') {
          pipeline.push(
            {
              $lookup: {
                from: 'employees',
                localField: 'employee',
                foreignField: '_id',
                as: 'emp'
              }
            },
            { $unwind: '$emp' },
            { $match: { 'emp.department': new mongoose.Types.ObjectId(department) } }
          );
        }

        pipeline.push({
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgHours: { $avg: '$hoursWorked' }
          }
        });

        data = await Attendance.aggregate(pipeline);
        break;
      }

      case 'leave': {
        const match = {};
        if (hasDateRange) match.fromDate = dateFilter;

        data = await Leave.aggregate([
          { $match: match },
          {
            $group: {
              _id: { type: '$type', status: '$status' },
              count: { $sum: 1 },
              days: { $sum: '$days' }
            }
          },
          { $sort: { '_id.type': 1 } }
        ]);
        break;
      }

      case 'payroll': {
        const match = {};
        if (from || to) {
          match.$and = [];
          if (from) {
            const fromDate = new Date(from);
            match.$and.push({
              $or: [
                { year: { $gt: fromDate.getFullYear() } },
                { year: fromDate.getFullYear(), month: { $gte: fromDate.getMonth() + 1 } }
              ]
            });
          }
          if (to) {
            const toDate = new Date(to);
            match.$and.push({
              $or: [
                { year: { $lt: toDate.getFullYear() } },
                { year: toDate.getFullYear(), month: { $lte: toDate.getMonth() + 1 } }
              ]
            });
          }
        }

        data = await Payroll.aggregate([
          ...(hasDateRange ? [{ $match: match }] : []),
          {
            $group: {
              _id: { month: '$month', year: '$year' },
              totalGross: { $sum: '$grossPay' },
              totalDeductions: { $sum: '$totalDeductions' },
              totalNet: { $sum: '$netPay' },
              employees: { $sum: 1 }
            }
          },
          { $sort: { '_id.year': -1, '_id.month': -1 } },
          { $limit: 24 }
        ]);
        break;
      }

      case 'performance': {
        data = await PerformanceReview.aggregate([
          { $match: { status: { $ne: 'draft' } } },
          {
            $group: {
              _id: '$overallScore',
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]);

        const byCategory = await PerformanceReview.aggregate([
          { $match: { status: { $ne: 'draft' } } },
          {
            $group: {
              _id: null,
              goals: { $avg: '$ratings.goals' },
              communication: { $avg: '$ratings.communication' },
              teamwork: { $avg: '$ratings.teamwork' },
              punctuality: { $avg: '$ratings.punctuality' },
              productivity: { $avg: '$ratings.productivity' }
            }
          }
        ]);

        data = { scoreDistribution: data, categoryAverages: byCategory[0] || null };
        break;
      }

      default:
        res.status(400);
        throw new Error(`Unknown report type: ${type}. Valid types: headcount, attendance, leave, payroll, performance`);
    }

    res.json({
      success: true,
      message: `${type} report generated`,
      data
    });
  } catch (error) {
    next(error);
  }
};
