'use strict';
const mongoose = require('mongoose');

const regionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  hubName: { type: String },
  hubLocation: { type: String },
  assignedAdminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  stats: {
    activeDrivers: { type: Number, default: 0 },
    activeRestaurants: { type: Number, default: 0 },
    ordersToday: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  collection: 'admin_regions'});

module.exports = mongoose.model('Region', regionSchema);
