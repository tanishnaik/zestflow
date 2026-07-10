'use strict';
const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'userRole' },
  userRole: { type: String, enum: ['Driver', 'RestaurantOwner'], required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // Optional reference to an order
  amount: { type: Number, required: true },
  type: { type: String, enum: ['delivery_fee', 'tip', 'bonus', 'withdrawal', 'restaurant_payout'], required: true },
  status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' }
}, {
  timestamps: true,
  collection: 'driver_payouts'});

module.exports = mongoose.model('Payout', payoutSchema);
