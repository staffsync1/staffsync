import Notification from '../models/Notification.js';

/**
 * Create notifications for one or many users.
 * @param {string|string[]} userIds - User id(s) to notify
 * @param {{title: string, message: string, type?: string, link?: string}} payload
 */
export const createNotification = async (userIds, payload) => {
  try {
    const ids = (Array.isArray(userIds) ? userIds : [userIds]).filter(Boolean);
    if (ids.length === 0) return;

    const docs = ids.map((id) => ({
      user: id,
      title: payload.title,
      message: payload.message,
      type: payload.type || 'general',
      link: payload.link || ''
    }));

    await Notification.insertMany(docs);
  } catch (error) {
    // Notifications should never break the main workflow
    console.error('createNotification failed:', error.message);
  }
};

/** Get all active user ids (for broadcast announcements) */
export const getAllUserIds = async (User) => {
  const users = await User.find({ isActive: true }).select('_id');
  return users.map((u) => u._id);
};
