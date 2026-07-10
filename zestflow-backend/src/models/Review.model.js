'use strict';
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  restaurantRating: { type: Number, required: true, min: 1, max: 5 },
  driverRating: { type: Number, min: 1, max: 5 },
  restaurantComment: { type: String },
  driverComment: { type: String },
  images: [{ type: String }],
  isVisible: { type: Boolean, default: true }
}, {
  timestamps: true,
  collection: 'customer_reviews'});

module.exports = mongoose.model('Review', reviewSchema);
