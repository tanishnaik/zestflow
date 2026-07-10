'use strict';
const { success, error, paginated } = require('../utils/response.utils');
const Restaurant = require('../models/Restaurant.model');
const MenuItem = require('../models/MenuItem.model');
const Review = require('../models/Review.model');

const ACTIVE_STATUS = 'active';

// ── Discover (geo-based, filtered) ────────────────────────
const discover = async (req, res, next) => {
  try {
    const { lat, lng, category, sort = 'rating', page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let query = { status: ACTIVE_STATUS };
    if (category && category !== 'All') query.cuisineCategories = category;

    const pipeline = [];

    if (lat && lng) {
      pipeline.push({
        $geoNear: {
          near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          distanceField: 'distanceKm',
          maxDistance: 20000, // 20 km
          spherical: true,
          query,
        },
      });
    } else {
      pipeline.push({ $match: query });
    }

    // Sort
    const sortMap = {
      rating: { avgRating: -1 },
      distance: { distanceKm: 1 },
      delivery_time: { deliveryTimeMin: 1 },
    };
    pipeline.push({ $sort: sortMap[sort] || { avgRating: -1 } });

    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: parseInt(limit) });

    pipeline.push({
      $project: {
        name: 1, tagline: 1, cuisineType: 1, cuisineCategories: 1,
        coverImage: 1, avgRating: 1, totalRatings: 1,
        deliveryTimeMin: 1, deliveryTimeMax: 1, deliveryFee: 1,
        minimumOrderValue: 1, priceTier: 1, tier: 1,
        distanceKm: 1, status: 1,
      },
    });

    const restaurants = await Restaurant.aggregate(pipeline);
    const total = await Restaurant.countDocuments(query);

    return paginated(res, restaurants, total, page, limit);
  } catch (err) { next(err); }
};

// ── Featured / Curated ─────────────────────────────────────
const getFeatured = async (req, res, next) => {
  try {
    const featured = await Restaurant.find({ status: ACTIVE_STATUS, tier: { $in: ['tier1', 'premium'] } })
      .sort({ avgRating: -1 })
      .limit(6)
      .select('name tagline cuisineType coverImage avgRating tier')
      .lean();
    return success(res, featured);
  } catch (err) { next(err); }
};

// ── Search ─────────────────────────────────────────────────
const search = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    if (!q) return error(res, 'Search query is required.', 400);
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { $text: { $search: q }, status: ACTIVE_STATUS };

    const results = await Restaurant.find(query, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(parseInt(limit))
      .select('name tagline cuisineType coverImage avgRating deliveryTimeMin deliveryTimeMax')
      .lean();

    const total = await Restaurant.countDocuments(query);
    return paginated(res, results, total, page, limit, 'Search results');
  } catch (err) { next(err); }
};

// ── Get by ID ──────────────────────────────────────────────
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findById(id).lean();
    if (!restaurant) return error(res, 'Restaurant not found.', 404);
    return success(res, restaurant);
  } catch (err) { next(err); }
};

// ── Get Menu ───────────────────────────────────────────────
const getMenu = async (req, res, next) => {
  try {
    const { id } = req.params;
    const items = await MenuItem.find({ restaurantId: id, isAvailable: true })
      .sort({ category: 1, sortOrder: 1 })
      .lean();

    const grouped = items.reduce((acc, item) => {
      const cat = item.category || 'Uncategorized';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    return success(res, grouped);
  } catch (err) { next(err); }
};

// ── Get Reviews ────────────────────────────────────────────
const getReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { restaurantId: id, isVisible: true };

    const reviews = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('customerId', 'name profilePhoto')
      .lean();

    const total = await Review.countDocuments(query);
    return paginated(res, reviews, total, page, limit);
  } catch (err) { next(err); }
};

module.exports = { discover, getFeatured, search, getById, getMenu, getReviews };
