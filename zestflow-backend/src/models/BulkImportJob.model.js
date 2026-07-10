'use strict';
const mongoose = require('mongoose');

const errorSchema = new mongoose.Schema({
  row: { type: Number },
  field: { type: String },
  message: { type: String }
});

const bulkImportJobSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  type: { type: String, enum: ['restaurants', 'drivers'], required: true },
  originalFileName: { type: String },
  totalRows: { type: Number, default: 0 },
  processedRows: { type: Number, default: 0 },
  failedRows: { type: Number, default: 0 },
  status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
  errors: [errorSchema],
  completedAt: { type: Date }
}, {
  timestamps: true,
  collection: 'admin_bulk_import_jobs',
  suppressReservedKeysWarning: true
});

module.exports = mongoose.model('BulkImportJob', bulkImportJobSchema);
