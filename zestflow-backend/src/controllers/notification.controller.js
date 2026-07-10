'use strict';
const { success, paginated } = require('../utils/response.utils');
const Notification = require('../models/Notification.model');

const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { recipientId: req.user.id };
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
      
    const total = await Notification.countDocuments(query);
    return paginated(res, notifications, total, page, limit);
  } catch (err) { next(err); }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      recipientId: req.user.id, isRead: false,
    });
    return success(res, { count });
  } catch (err) { next(err); }
};

const markAsRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientId: req.user.id },
      { isRead: true }
    );
    return success(res, null, 'Notification marked as read');
  } catch (err) { next(err); }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipientId: req.user.id, isRead: false },
      { isRead: true }
    );
    return success(res, null, 'All notifications marked as read');
  } catch (err) { next(err); }
};

const deleteNotification = async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({
      _id: req.params.id, recipientId: req.user.id,
    });
    return success(res, null, 'Notification deleted');
  } catch (err) { next(err); }
};

module.exports = { getNotifications, getUnreadCount, markAsRead, markAllRead, deleteNotification };
