import PerformanceReview from '../models/PerformanceReview.js';
import Employee from '../models/Employee.js';
import { createNotification } from '../utils/notify.js';

const computeOverall = (ratings = {}) => {
  const values = Object.values(ratings).map(Number).filter((n) => !isNaN(n));
  if (values.length === 0) return 3;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
};

// @desc    My performance reviews
// @route   GET /api/performance/me
// @access  Private
export const getMyReviews = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      return res.json({ success: true, message: 'Reviews retrieved', data: [] });
    }

    const reviews = await PerformanceReview.find({ employee: employee._id })
      .populate('reviewer', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Reviews retrieved',
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List reviews (HR/Admin: all, Manager: team)
// @route   GET /api/performance
// @access  HR, Manager, Admin
export const listReviews = async (req, res, next) => {
  try {
    const { employee: employeeId, status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status && status !== 'all') filter.status = status;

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

    const [reviews, total] = await Promise.all([
      PerformanceReview.find(filter)
        .populate({ path: 'employee', select: 'employeeId designation user', populate: { path: 'user', select: 'name email' } })
        .populate('reviewer', 'name role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      PerformanceReview.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Reviews retrieved',
      data: {
        reviews,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single review
// @route   GET /api/performance/:id
// @access  Private (self, reviewer, HR, Manager)
export const getReview = async (req, res, next) => {
  try {
    const review = await PerformanceReview.findById(req.params.id)
      .populate({ path: 'employee', select: 'employeeId designation user', populate: { path: 'user', select: 'name email' } })
      .populate('reviewer', 'name role');

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    res.json({
      success: true,
      message: 'Review retrieved',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create performance review
// @route   POST /api/performance
// @access  HR, Manager, Admin
export const createReview = async (req, res, next) => {
  try {
    const { employee: employeeId, period, ratings, strengths, improvements, comments, status } = req.body;

    if (!employeeId || !period) {
      res.status(400);
      throw new Error('Employee and period are required');
    }

    const employee = await Employee.findById(employeeId).populate('user', 'name');
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    // Managers may only review their team
    if (req.user.role === 'manager') {
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      if (employee.manager?.toString() !== managerEmployee?._id?.toString()) {
        res.status(403);
        throw new Error('You can only create reviews for your team members');
      }
    }

    const review = await PerformanceReview.create({
      employee: employeeId,
      reviewer: req.user._id,
      period,
      ratings: ratings || {},
      overallScore: computeOverall(ratings),
      strengths: strengths || '',
      improvements: improvements || '',
      comments: comments || '',
      status: status || 'draft'
    });

    if ((status || 'draft') !== 'draft' && employee.user?._id) {
      await createNotification(employee.user._id, {
        title: 'Performance Review Available',
        message: `Your performance review for ${period} has been shared`,
        type: 'performance',
        link: '/performance'
      });
    }

    const populated = await PerformanceReview.findById(review._id)
      .populate('reviewer', 'name role');

    res.status(201).json({
      success: true,
      message: 'Performance review created successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update performance review
// @route   PUT /api/performance/:id
// @access  HR, Manager (reviewer), Admin
export const updateReview = async (req, res, next) => {
  try {
    const review = await PerformanceReview.findById(req.params.id).populate('employee', 'user');
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    const wasDraft = review.status === 'draft';
    const { period, ratings, strengths, improvements, comments, status } = req.body;

    if (period !== undefined) review.period = period;
    if (ratings !== undefined) {
      review.ratings = ratings;
      review.overallScore = computeOverall(ratings);
    }
    if (strengths !== undefined) review.strengths = strengths;
    if (improvements !== undefined) review.improvements = improvements;
    if (comments !== undefined) review.comments = comments;
    if (status !== undefined) review.status = status;

    await review.save();

    // Notify when a draft becomes visible to the employee
    if (wasDraft && review.status !== 'draft' && review.employee?.user) {
      await createNotification(review.employee.user, {
        title: 'Performance Review Available',
        message: `Your performance review for ${review.period} has been shared`,
        type: 'performance',
        link: '/performance'
      });
    }

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete performance review
// @route   DELETE /api/performance/:id
// @access  HR, Admin
export const deleteReview = async (req, res, next) => {
  try {
    const review = await PerformanceReview.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    await review.deleteOne();

    res.json({
      success: true,
      message: 'Review deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};
