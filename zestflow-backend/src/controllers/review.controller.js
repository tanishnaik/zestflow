'use strict';
const { success, error, paginated } = require('../utils/response.utils');
const Review = require('../models/Review.model');
const Order = require('../models/Order.model');
const Restaurant = require('../models/Restaurant.model');
const Driver = require('../models/Driver.model');

// ── Submit Review ──────────────────────────────────────────
const submitReview = async (req, res, next) => {
  try {
    const { orderId, restaurantRating, driverRating, restaurantComment, driverComment, images } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order || order.customerId.toString() !== req.user.id) {
      return error(res, 'Order not found or access denied.', 404);
    }
    
    if (order.status !== 'delivered') {
      return error(res, 'Can only review delivered orders.', 400);
    }

    const existing = await Review.findOne({ orderId });
    if (existing) return error(res, 'Order already reviewed.', 400);

    const review = new Review({
      orderId,
      customerId: req.user.id,
      restaurantId: order.restaurantId,
      driverId: order.driverId,
      restaurantRating,
      driverRating,
      restaurantComment,
      driverComment,
      images
    });

    await review.save();

    // Async Update Averages
    updateRestaurantRating(order.restaurantId).catch(console.error);
    if (order.driverId && driverRating) {
      updateDriverRating(order.driverId).catch(console.error);
    }

    return success(res, review, 'Review submitted successfully', 201);
  } catch (err) { next(err); }
};

// ── Get Reviews ──────────────────────────────────────────────
const getReviews = async (req, res, next) => {
  try {
    const { restaurantId, driverId, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { isVisible: true };
    if (restaurantId) query.restaurantId = restaurantId;
    if (driverId) query.driverId = driverId;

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

// ── Internal Aggregation Helpers ───────────────────────────
async function updateRestaurantRating(restaurantId) {
  const result = await Review.aggregate([
    { $match: { restaurantId } },
    { $group: { _id: null, avgRating: { $avg: '$restaurantRating' }, total: { $sum: 1 } } }
  ]);
  
  if (result.length > 0) {
    await Restaurant.findByIdAndUpdate(restaurantId, {
      avgRating: Number(result[0].avgRating.toFixed(1)),
      totalRatings: result[0].total
    });
  }
}

async function updateDriverRating(driverId) {
  const result = await Review.aggregate([
    { $match: { driverId, driverRating: { $exists: true } } },
    { $group: { _id: null, avgRating: { $avg: '$driverRating' }, total: { $sum: 1 } } }
  ]);
  
  if (result.length > 0) {
    await Driver.findByIdAndUpdate(driverId, {
      rating: Number(result[0].avgRating.toFixed(1)),
      ratingCount: result[0].total
    });
  }
}

module.exports = { submitReview, getReviews };
