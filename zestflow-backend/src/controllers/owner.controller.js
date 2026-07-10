'use strict';
const { success, error } = require('../utils/response.utils');
const { uploadToCloudinary } = require('../middleware/upload.middleware');
const RestaurantOwner = require('../models/RestaurantOwner.model');
const Restaurant = require('../models/Restaurant.model');
const Order = require('../models/Order.model');

// ── Get Dashboard / Stats ──────────────────────────────────
const getDashboard = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id);
    if (!owner?.restaurantId) return error(res, 'No restaurant linked.', 404);

    const restaurantId = owner.restaurantId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const matchToday = { restaurantId, createdAt: { $gte: today } };

    // Get today's stats using Mongoose aggregation
    const ordersStats = await Order.aggregate([
      { $match: matchToday },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$subtotal' }, // Subtotal is what restaurant earns
          activeOrdersCount: {
            $sum: {
              $cond: [{ $in: ['$status', ['pending', 'confirmed', 'preparing', 'ready_for_pickup']] }, 1, 0]
            }
          },
          completedOrdersCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const stats = ordersStats[0] || { totalRevenue: 0, activeOrdersCount: 0, completedOrdersCount: 0 };
    return success(res, stats);
  } catch (err) { next(err); }
};

// ── Get Profile ────────────────────────────────────────────
const getProfile = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id).select('-passwordHash').lean();
    return success(res, owner);
  } catch (err) { next(err); }
};

// ── Get Restaurant Details ─────────────────────────────────
const getRestaurantDetails = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id);
    if (!owner?.restaurantId) return error(res, 'No restaurant linked.', 404);

    const restaurant = await Restaurant.findById(owner.restaurantId).lean();
    return success(res, restaurant);
  } catch (err) { next(err); }
};

// ── Onboarding / Update Restaurant ─────────────────────────
const updateRestaurant = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id);
    let restaurant = owner?.restaurantId ? await Restaurant.findById(owner.restaurantId) : null;

    const update = { ...req.body };
    delete update.status; // status changes always handled by admin only

    if (update.location && !update.address) {
      update.address = update.location;
      delete update.location;
    }

    if (!restaurant) {
      // Brand new — create and set pending
      restaurant = new Restaurant({
        ownerId: owner._id,
        status: 'pending_approval',
        ...update,
      });
      await restaurant.save();
      owner.restaurantId = restaurant._id;
      await owner.save();
    } else {
      Object.assign(restaurant, update);
      // Only send to pending_approval if it's a draft (not yet submitted)
      // Never downgrade an active/paused restaurant back to pending on routine saves
      if (restaurant.status === 'draft' || restaurant.status === 'rejected') {
        restaurant.status = 'pending_approval';
        restaurant.rejectionReason = undefined;
      }
      // active and paused restaurants stay as-is on profile updates
      await restaurant.save();
    }

    return success(res, restaurant, 'Restaurant updated successfully');
  } catch (err) { next(err); }
};

// ── Submit for Approval ────────────────────────────────────
const submitForApproval = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id);
    if (!owner?.restaurantId) return error(res, 'No restaurant linked.', 404);

    const restaurant = await Restaurant.findById(owner.restaurantId);
    if (restaurant.status === 'pending_approval') {
      return error(res, 'Already submitted for approval.', 400);
    }
    
    restaurant.status = 'pending_approval';
    await restaurant.save();

    return success(res, null, 'Submitted for admin approval');
  } catch (err) { next(err); }
};

// ── Toggle Open/Close ──────────────────────────────────────
const toggleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'paused'].includes(status)) {
      return error(res, 'Invalid status.', 400);
    }

    const owner = await RestaurantOwner.findById(req.user.id);
    if (!owner?.restaurantId) return error(res, 'No restaurant linked.', 404);

    const restaurant = await Restaurant.findById(owner.restaurantId);
    
    if (restaurant.status !== 'active' && restaurant.status !== 'paused') {
      return error(res, 'Cannot toggle status unless approved by admin.', 403);
    }

    restaurant.status = status;
    await restaurant.save();

    return success(res, null, `Restaurant status set to ${status}`);
  } catch (err) { next(err); }
};

// ── Upload Images (Cover / Banner) ─────────────────────────
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded.', 400);
    const { type } = req.body; // 'cover' or 'banner'

    const owner = await RestaurantOwner.findById(req.user.id);
    const restaurant = await Restaurant.findById(owner.restaurantId);
    
    const result = await uploadToCloudinary(req.file.buffer, `restaurants/${restaurant._id}`);
    
    if (type === 'cover') {
      restaurant.coverImage = result.secure_url;
    } else {
      restaurant.bannerImages.push(result.secure_url);
    }
    await restaurant.save();

    return success(res, { url: result.secure_url }, 'Image uploaded');
  } catch (err) { next(err); }
};

// ── Onboarding Hooks ───────────────────────────────────────
const saveIdentity = async (req, res, next) => {
  try {
    return success(res, null, 'Identity saved');
  } catch (err) { next(err); }
};
const saveLocation = async (req, res, next) => {
  try {
    return success(res, null, 'Location saved');
  } catch (err) { next(err); }
};
const saveInitialMenu = async (req, res, next) => {
  try {
    return success(res, null, 'Menu saved');
  } catch (err) { next(err); }
};
const saveVisuals = async (req, res, next) => {
  try {
    return success(res, null, 'Visuals saved');
  } catch (err) { next(err); }
};
const getOnboardingStatus = async (req, res, next) => {
  try {
    return success(res, { step: 1 }, 'Onboarding status');
  } catch (err) { next(err); }
};

// ── Profile Updates ────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findByIdAndUpdate(req.user.id, req.body, { new: true });
    return success(res, owner, 'Profile updated');
  } catch (err) { next(err); }
};

// ── Analytics ──────────────────────────────────────────────
const getAnalytics = async (req, res, next) => {
  try {
    const owner = await RestaurantOwner.findById(req.user.id);
    if (!owner?.restaurantId) return error(res, 'No restaurant linked.', 404);

    const restaurantId = owner.restaurantId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [stats, topItems] = await Promise.all([
      Order.aggregate([
        { $match: { restaurantId: new (require('mongoose').Types.ObjectId)(restaurantId) } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$subtotal' },
            totalOrders: { $sum: 1 },
            avgOrderValue: { $avg: '$subtotal' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { restaurantId: new (require('mongoose').Types.ObjectId)(restaurantId), status: 'delivered' } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            count: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.subtotal' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const summary = stats[0] || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 };

    return success(res, {
      totalRevenue: summary.totalRevenue,
      totalOrders: summary.totalOrders,
      avgOrderValue: Math.round(summary.avgOrderValue || 0),
      topItems: topItems.map((item) => ({ name: item._id, count: item.count, revenue: item.revenue })),
    });
  } catch (err) { next(err); }
};
const getTopItems = async (req, res, next) => {
  try {
    return success(res, [], 'Top items retrieved');
  } catch (err) { next(err); }
};

module.exports = {
  getDashboard, getProfile, getRestaurant: getRestaurantDetails,
  updateRestaurant, submitForApproval, toggleStatus, uploadImage,
  saveIdentity, saveLocation, saveInitialMenu, saveVisuals, getOnboardingStatus,
  updateProfile, getAnalytics, getTopItems
};
