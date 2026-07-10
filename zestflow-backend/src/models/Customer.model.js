'use strict';
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String, enum: ['Home', 'Office', 'Other'], default: 'Other' },
  fullAddress: { type: String, required: true },
  landmark: { type: String },
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  isDefault: { type: Boolean, default: false }
});

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  profilePhoto: { type: String, default: null },
  addresses: [addressSchema],
  favoriteRestaurantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }]
}, {
  timestamps: true,
  collection: 'customer_users'});

module.exports = mongoose.model('Customer', customerSchema);
