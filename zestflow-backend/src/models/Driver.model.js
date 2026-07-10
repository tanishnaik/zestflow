'use strict';
const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  type: { type: String, enum: ['driving_license', 'aadhar', 'pan', 'rc', 'insurance'], required: true },
  fileUrl: { type: String, required: true },
  status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  uploadedAt: { type: Date, default: Date.now },
  verifiedAt: { type: Date },
  rejectionReason: { type: String }
});

const driverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  status: { type: String, enum: ['pending_approval', 'active', 'rejected'], default: 'pending_approval' },
  onlineStatus: { type: String, enum: ['online', 'offline'], default: 'offline' },
  profilePhoto: { type: String, default: null },
  currentLocation: {
    lat: { type: Number },
    lng: { type: Number }
  },
  vehicleInfo: {
    type: { type: String }, // e.g. 'bike', 'scooter'
    make: { type: String },
    model: { type: String },
    year: { type: String },
    licensePlate: { type: String },
    color: { type: String },
    insuranceDocUrl: { type: String },
    registrationDocUrl: { type: String }
  },
  documents: [documentSchema],
  earningsBalance: { type: Number, default: 0 },
  totalEarningsAllTime: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  totalDeliveries: { type: Number, default: 0 },
  regionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Region', default: null },
  bankDetails: {
    accountNumber: { type: String },
    ifsc: { type: String },
    bankName: { type: String }
  }
}, {
  timestamps: true,
  collection: 'driver_users'});

// GeoJSON index for proximity searches
driverSchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.model('Driver', driverSchema);
