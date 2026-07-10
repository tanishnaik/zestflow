'use strict';
const mongoose = require('mongoose');

const restaurantOwnerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
  earningsBalance: { type: Number, default: 0 },
  totalEarningsAllTime: { type: Number, default: 0 }
}, {
  timestamps: true,
  collection: 'restaurant_owners'});

module.exports = mongoose.model('RestaurantOwner', restaurantOwnerSchema);
