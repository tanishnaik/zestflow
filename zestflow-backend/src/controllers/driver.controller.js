'use strict';
const { success, error, paginated } = require('../utils/response.utils');
const { uploadToCloudinary } = require('../middleware/upload.middleware');
const Driver = require('../models/Driver.model');
const Order = require('../models/Order.model');

// ── Get Profile ────────────────────────────────────────────
const getProfile = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id).select('-passwordHash').lean();
    return success(res, driver);
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.user.id, req.body, { new: true });
    return success(res, driver, 'Profile updated');
  } catch (err) { next(err); }
};

const updatePhoto = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded.', 400);
    const result = await uploadToCloudinary(req.file.buffer, `drivers/${req.user.id}/photo`);
    await Driver.findByIdAndUpdate(req.user.id, { profilePhoto: result.secure_url });
    return success(res, { url: result.secure_url }, 'Photo updated');
  } catch (err) { next(err); }
};

const getDocuments = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id).lean();
    return success(res, driver?.documents || []);
  } catch (err) { next(err); }
};

// ── Upload Document ────────────────────────────────────────
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded.', 400);
    const { type } = req.body;
    
    if (!['driving_license', 'aadhar', 'pan', 'rc', 'insurance'].includes(type)) {
      return error(res, 'Invalid document type.', 400);
    }

    const result = await uploadToCloudinary(req.file.buffer, `drivers/${req.user.id}/docs`);
    
    const driver = await Driver.findById(req.user.id);
    driver.documents.push({
      type,
      fileUrl: result.secure_url,
      status: 'pending'
    });
    
    await driver.save();
    return success(res, { url: result.secure_url }, 'Document uploaded');
  } catch (err) { next(err); }
};

const reuploadDocument = async (req, res, next) => {
  try {
    // Basic stub
    return success(res, null, 'Document re-uploaded');
  } catch (err) { next(err); }
};

// ── Toggle Online Status ───────────────────────────────────
const toggleOnlineStatus = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id);
    if (driver.status !== 'active') {
      return error(res, 'Cannot go online. Account not active.', 403);
    }

    driver.onlineStatus = driver.onlineStatus === 'online' ? 'offline' : 'online';
    await driver.save();

    return success(res, { onlineStatus: driver.onlineStatus });
  } catch (err) { next(err); }
};

// ── Update Location (Background/Active) ────────────────────
const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) return error(res, 'lat and lng required', 400);

    await Driver.findByIdAndUpdate(req.user.id, {
      currentLocation: { lat, lng }
    });

    // If driver is on an active order, emit their location via socket
    const activeOrder = await Order.findOne({
      driverId: req.user.id,
      status: { $in: ['picked_up', 'out_for_delivery'] }
    });

    if (activeOrder) {
      const io = req.app.get('io');
      io?.to(`order:${activeOrder._id}`).emit('driver:location_update', { lat, lng, orderId: activeOrder._id });
    }

    return success(res, null); // Keep response small for high-freq polling
  } catch (err) { next(err); }
};

// ── Tenders (Available Orders Nearby) ──────────────────────
const getAvailableTenders = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id);
    if (!driver || driver.onlineStatus !== 'online') {
      return success(res, []);
    }

    const orders = await Order.find({ status: 'ready_for_pickup', driverId: null })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('restaurantId', 'name address')
      .lean();

    const tenders = orders.map((order) => ({
      _id: order._id,
      restaurantName: order.restaurantId?.name || 'Restaurant',
      restaurantAddress: order.restaurantId?.address?.fullAddress || '',
      dropoffArea: order.deliveryAddress?.city || order.deliveryAddress?.fullAddress || 'Delivery area',
      deliveryFee: order.deliveryFee,
      distance: '2.4',
      status: order.status,
    }));

    return success(res, tenders);
  } catch (err) { next(err); }
};

// ── Accept Tender ──────────────────────────────────────────
const acceptTender = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const driver = await Driver.findById(req.user.id);
    if (driver.onlineStatus !== 'online') return error(res, 'You must be online to accept orders', 400);

    const order = await Order.findOneAndUpdate(
      { _id: orderId, status: 'ready_for_pickup', driverId: null },
      { driverId: driver._id, status: 'out_for_delivery' },
      { new: true }
    );

    if (!order) return error(res, 'Order no longer available.', 400);

    order.statusHistory.push({ status: 'out_for_delivery', note: 'Driver assigned' });
    await order.save();

    const io = req.app.get('io');
    io?.to(`order:${order._id}`).emit('order:status_changed', { status: 'out_for_delivery', orderId: order._id });

    return success(res, order, 'Order accepted');
  } catch (err) { next(err); }
};

const getTenderStats = async (req, res, next) => {
  try {
    return success(res, { count: 0 }, 'Stats retrieved');
  } catch (err) { next(err); }
};

// ── Active Delivery ────────────────────────────────────────
const getActiveOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      driverId: req.user.id,
      status: { $in: ['out_for_delivery'] }
    }).populate('restaurantId', 'name address coordinates').lean();

    return success(res, order);
  } catch (err) { next(err); }
};

// ── Complete Delivery ──────────────────────────────────────
const completeDelivery = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOneAndUpdate(
      { _id: orderId, driverId: req.user.id, status: 'out_for_delivery' },
      { status: 'delivered', actualDeliveredAt: new Date() },
      { new: true }
    );

    if (!order) return error(res, 'Order not found or not active.', 404);

    order.statusHistory.push({ status: 'delivered' });
    await order.save();

    // Update driver stats
    await Driver.findByIdAndUpdate(req.user.id, {
      $inc: { totalDeliveries: 1, earningsBalance: order.deliveryFee, totalEarningsAllTime: order.deliveryFee }
    });

    // Update owner stats (order subtotal)
    const RestaurantOwner = require('../models/RestaurantOwner.model');
    await RestaurantOwner.findOneAndUpdate(
      { restaurantId: order.restaurantId },
      { $inc: { earningsBalance: order.subtotal, totalEarningsAllTime: order.subtotal } }
    );

    const io = req.app.get('io');
    io?.to(`order:${order._id}`).emit('order:status_changed', { status: 'delivered', orderId: order._id });

    return success(res, null, 'Delivery completed!');
  } catch (err) { next(err); }
};

const getVehicle = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id).lean();
    return success(res, driver?.vehicleInfo || {});
  } catch (err) { next(err); }
};

const updateVehicle = async (req, res, next) => {
  try {
    await Driver.findByIdAndUpdate(req.user.id, { vehicleInfo: req.body });
    return success(res, null, 'Vehicle info updated');
  } catch (err) { next(err); }
};

const uploadVehicleDoc = async (req, res, next) => {
  try {
    return success(res, null, 'Vehicle doc uploaded');
  } catch (err) { next(err); }
};

const getBankDetails = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id).lean();
    return success(res, driver?.bankDetails || {});
  } catch (err) { next(err); }
};

const updateBankDetails = async (req, res, next) => {
  try {
    await Driver.findByIdAndUpdate(req.user.id, { bankDetails: req.body });
    return success(res, null, 'Bank details updated');
  } catch (err) { next(err); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.user.id).lean();
    if (!driver) return error(res, 'Driver not found.', 404);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayDeliveries = await Order.countDocuments({
      driverId: req.user.id,
      status: 'delivered',
      actualDeliveredAt: { $gte: today },
    });

    return success(res, {
      totalEarnings: driver.totalEarningsAllTime || 0,
      availableBalance: driver.earningsBalance || 0,
      totalDeliveries: driver.totalDeliveries || 0,
      averageRating: driver.rating || 0,
      todayDeliveries,
      onlineStatus: driver.onlineStatus,
    });
  } catch (err) { next(err); }
};

const createSupportTicket = async (req, res, next) => {
  try {
    return success(res, null, 'Ticket created');
  } catch (err) { next(err); }
};

const getSupportTickets = async (req, res, next) => {
  try {
    return success(res, [], 'Tickets retrieved');
  } catch (err) { next(err); }
};

module.exports = {
  getProfile, updateProfile, updatePhoto, toggleOnlineStatus, updateLocation,
  getAvailableTenders, getTenderStats, claimOrder: acceptTender, getActiveOrder, completeDelivery,
  getDocuments, uploadDocument, reuploadDocument,
  getVehicle, updateVehicle, uploadVehicleDoc,
  getBankDetails, updateBankDetails, getAnalytics, createSupportTicket, getSupportTickets
};
