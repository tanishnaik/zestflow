'use strict';
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  customizations: [{ type: mongoose.Schema.Types.Mixed }],
  subtotal: { type: Number, required: true }
}, {
  timestamps: true,
  collection: 'core_order_items'});

module.exports = mongoose.model('OrderItem', orderItemSchema);
