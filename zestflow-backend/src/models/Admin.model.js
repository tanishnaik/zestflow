'use strict';
const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['super_admin', 'regional_admin'], default: 'regional_admin' },
  assignedRegionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Region', default: null },
  permissions: [{ type: String }]
}, {
  timestamps: true,
  collection: 'admin_admins'});

module.exports = mongoose.model('Admin', adminSchema);
