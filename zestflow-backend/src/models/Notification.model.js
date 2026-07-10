'use strict';
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
  recipientType: { type: String, enum: ['customer', 'driver', 'owner', 'admin'], required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed },
  isRead: { type: Boolean, default: false }
}, {
  timestamps: true,
  collection: 'core_notifications'});

module.exports = mongoose.model('Notification', notificationSchema);
