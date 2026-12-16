import Announcement from '../models/Announcement.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { createNotification, getAllUserIds } from '../utils/notify.js';

// @desc    List announcements (filtered by audience visibility)
// @route   GET /api/announcements
// @access  Private
export const listAnnouncements = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    // Determine audience scope for the current user
    const employee = await Employee.findOne({ user: req.user._id }).populate('department manager');
    const orConditions = [{ audience: 'all' }];

    if (employee?.department) {
      orConditions.push({ audience: 'department', department: employee.department._id });
    }
    // Team announcements: authored by the user's manager
    if (employee?.manager?.user) {
      orConditions.push({ audience: 'team', author: employee.manager.user });
    }

    const filter = { $or: orConditions };
    // Admin/HR see everything
    if (['admin', 'hr'].includes(req.user.role)) {
      delete filter.$or;
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [announcements, total] = await Promise.all([
      Announcement.find(filter)
        .populate('author', 'name role')
        .populate('department', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Announcement.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Announcements retrieved',
      data: {
        announcements,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
// @access  HR, Manager, Admin
export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, body, audience, department, priority, expiresAt } = req.body;

    if (!title || !body) {
      res.status(400);
      throw new Error('Title and body are required');
    }

    const announcement = await Announcement.create({
      title,
      body,
      author: req.user._id,
      audience: audience || 'all',
      department: department || null,
      priority: priority || 'normal',
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    // Notify target audience
    let userIds = [];
    if ((audience || 'all') === 'all') {
      userIds = await getAllUserIds(User);
    } else if (audience === 'department' && department) {
      const employees = await Employee.find({ department }).populate('user', '_id');
      userIds = employees.map((e) => e.user?._id).filter(Boolean);
    } else if (audience === 'team' && req.user.role === 'manager') {
      const managerEmployee = await Employee.findOne({ user: req.user._id });
      if (managerEmployee) {
        const team = await Employee.find({ manager: managerEmployee._id }).populate('user', '_id');
        userIds = team.map((e) => e.user?._id).filter(Boolean);
      }
    }

    // Don't notify the author
    userIds = userIds.filter((id) => id.toString() !== req.user._id.toString());

    await createNotification(userIds, {
      title: `New Announcement: ${title}`,
      message: body.length > 120 ? `${body.slice(0, 120)}...` : body,
      type: 'announcement',
      link: '/announcements'
    });

    res.status(201).json({
      success: true,
      message: 'Announcement posted successfully',
      data: announcement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  HR, Admin (author)
export const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      res.status(404);
      throw new Error('Announcement not found');
    }

    const isAuthor = announcement.author.toString() === req.user._id.toString();
    if (!isAuthor && !['admin', 'hr'].includes(req.user.role)) {
      res.status(403);
      throw new Error('You can only edit your own announcements');
    }

    const { title, body, audience, department, priority, expiresAt } = req.body;
    if (title !== undefined) announcement.title = title;
    if (body !== undefined) announcement.body = body;
    if (audience !== undefined) announcement.audience = audience;
    if (department !== undefined) announcement.department = department || null;
    if (priority !== undefined) announcement.priority = priority;
    if (expiresAt !== undefined) announcement.expiresAt = expiresAt ? new Date(expiresAt) : null;

    await announcement.save();

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: announcement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  HR, Admin (author)
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      res.status(404);
      throw new Error('Announcement not found');
    }

    const isAuthor = announcement.author.toString() === req.user._id.toString();
    if (!isAuthor && !['admin', 'hr'].includes(req.user.role)) {
      res.status(403);
      throw new Error('You can only delete your own announcements');
    }

    await announcement.deleteOne();

    res.json({
      success: true,
      message: 'Announcement deleted successfully',
      data: null
    });
  } catch (error) {
    next(error);
  }
};
