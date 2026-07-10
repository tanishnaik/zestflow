'use strict';
const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: String, default: 'General' },
  dietType: { type: String, enum: ['veg', 'non-veg', 'vegan'], default: 'veg' },
  image: { type: String, default: null },
  isAvailable: { type: Boolean, default: true },
  preparationTimeMinutes: { type: Number, default: 15 },
  customizations: [{ type: mongoose.Schema.Types.Mixed }], // Flexible array of custom options
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true,
  collection: 'restaurant_menu_items'});

module.exports = mongoose.model('MenuItem', menuItemSchema);
