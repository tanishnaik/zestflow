'use strict';
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', default: null },
  status: {
    type: String,
    enum: [
      'pending', 'confirmed', 'preparing', 'ready_for_pickup',
      'picked_up', 'out_for_delivery', 'delivered', 'cancelled'
    ],
    default: 'pending'
  },
  items: [{ type: mongoose.Schema.Types.Mixed }], // Subdocument of order items duplicated for historical record
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  taxes: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  deliveryAddress: {
    label: { type: String },
    fullAddress: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  paymentMethod: { type: String, enum: ['upi', 'card', 'cod'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentTransactionId: { type: String },
  specialInstructions: { type: String },
  estimatedDeliveryAt: { type: Date },
  actualDeliveredAt: { type: Date },
  statusHistory: [{
    status: { type: String },
    changedAt: { type: Date, default: Date.now },
    note: { type: String }
  }],
  cancellationReason: { type: String }
}, {
  timestamps: true,
  collection: 'core_orders'});

module.exports = mongoose.model('Order', orderSchema);
