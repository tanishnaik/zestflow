'use strict';
const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tagline: { type: String },
  description: { type: String },
  cuisineType: { type: String },
  cuisineCategories: [{ type: String }],
  priceTier: { type: Number, min: 1, max: 4, default: 2 },
  attributes: [{ type: String }],
  address: {
    fullAddress: { type: String },
    city: { type: String },
    pincode: { type: String }
  },
  coordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
  },
  operatingHours: { type: mongoose.Schema.Types.Mixed },
  status: { 
    type: String, 
    enum: ['draft', 'onboarding', 'pending_approval', 'active', 'paused', 'rejected'], 
    default: 'draft' 
  },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'RestaurantOwner' },
  regionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Region', default: null },
  coverImage: { type: String, default: null },
  bannerImages: [{ type: String }],
  avgRating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  deliveryTimeMin: { type: Number, default: 30 },
  deliveryTimeMax: { type: Number, default: 60 },
  deliveryFee: { type: Number, default: 0 },
  minimumOrderValue: { type: Number, default: 0 },
  tier: { type: String, enum: ['standard', 'premium', 'tier1'], default: 'standard' },
  rejectionReason: { type: String }
}, {
  timestamps: true,
  collection: 'restaurant_profiles'});

// Indexes for text search and proximity
restaurantSchema.index({ coordinates: '2dsphere' });
restaurantSchema.index({ name: 'text', tagline: 'text' });

module.exports = mongoose.model('Restaurant', restaurantSchema);
