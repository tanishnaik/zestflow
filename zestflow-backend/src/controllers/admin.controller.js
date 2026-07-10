'use strict';
const { success, error, paginated } = require('../utils/response.utils');
const { parseCSV } = require('../utils/csvParser.utils');
const Restaurant = require('../models/Restaurant.model');
const Driver = require('../models/Driver.model');
const Customer = require('../models/Customer.model');
const Order = require('../models/Order.model');
const BulkImportJob = require('../models/BulkImportJob.model');

// ── Global Dashboard Stats ─────────────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalRestaurants,
      totalDrivers,
      totalCustomers,
      totalOrders,
      ordersToday,
      pendingRestaurants,
      pendingDrivers
    ] = await Promise.all([
      Restaurant.countDocuments(),
      Driver.countDocuments(),
      Customer.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Restaurant.countDocuments({ status: 'pending_approval' }),
      Driver.countDocuments({ status: 'pending_approval' })
    ]);

    return success(res, {
      totalRestaurants, totalDrivers, totalCustomers,
      totalOrders, ordersToday, pendingRestaurants, pendingDrivers
    });
  } catch (err) { next(err); }
};

// ── Approvals (Restaurants & Drivers) ──────────────────────
const getPendingApprovals = async (req, res, next) => {
  try {
    const { type } = req.query; // 'restaurant' or 'driver'
    
    if (type === 'restaurant') {
      const list = await Restaurant.find({ status: 'pending_approval' })
        .populate('ownerId', 'name email phone')
        .lean();
      return success(res, list);
    } else {
      const list = await Driver.find({ status: 'pending_approval' }).lean();
      return success(res, list);
    }
  } catch (err) { next(err); }
};

const processApproval = async (req, res, next) => {
  try {
    const { id, type, action, reason } = req.body;
    
    if (!['approve', 'reject'].includes(action)) {
      return error(res, 'Action must be approve or reject', 400);
    }

    if (type === 'restaurant') {
      const status = action === 'approve' ? 'active' : 'rejected';
      await Restaurant.findByIdAndUpdate(id, { status, rejectionReason: reason });
      return success(res, null, `Restaurant ${status}`);
    } else if (type === 'driver') {
      const status = action === 'approve' ? 'active' : 'rejected';
      await Driver.findByIdAndUpdate(id, { status, 'documents.$[].status': action === 'approve' ? 'verified' : 'rejected' });
      return success(res, null, `Driver ${status}`);
    }

    return error(res, 'Invalid type', 400);
  } catch (err) { next(err); }
};

// ── Bulk Imports ───────────────────────────────────────────
const uploadBulkCSV = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No CSV file uploaded.', 400);
    const { type } = req.body; // 'restaurants' or 'drivers'
    
    if (!['restaurants', 'drivers'].includes(type)) {
      return error(res, 'Invalid import type.', 400);
    }

    const job = new BulkImportJob({
      adminId: req.user.id,
      type,
      originalFileName: req.file.originalname,
      status: 'processing'
    });
    await job.save();

    // Async processing
    processBulkImport(job._id, req.file.buffer, type).catch(console.error);

    return success(res, { jobId: job._id }, 'File accepted for processing. Check job status.');
  } catch (err) { next(err); }
};

const getImportJobs = async (req, res, next) => {
  try {
    const jobs = await BulkImportJob.find().sort({ createdAt: -1 }).limit(20).lean();
    return success(res, jobs);
  } catch (err) { next(err); }
};

// ── Background Processor for CSV ───────────────────────────
async function processBulkImport(jobId, buffer, type) {
  try {
    const records = await parseCSV(buffer);
    let successCount = 0;
    let failedCount = 0;
    let errors = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      try {
        if (type === 'restaurants') {
          // Dummy logic: typically you'd also create the owner
          const r = new Restaurant({
            name: row.name,
            tagline: row.tagline,
            status: 'active'
          });
          await r.save();
        }
        successCount++;
      } catch (e) {
        failedCount++;
        errors.push({ row: i + 1, message: e.message });
      }
    }

    await BulkImportJob.findByIdAndUpdate(jobId, {
      status: 'completed',
      totalRows: records.length,
      processedRows: successCount,
      failedRows: failedCount,
      errors,
      completedAt: new Date()
    });

  } catch (e) {
    await BulkImportJob.findByIdAndUpdate(jobId, { status: 'failed', errors: [{ message: e.message }] });
  }
}

// ── Stubbed Endpoints for Router ───────────────────────────
const getMerchantActivity = async (req, res, next) => success(res, []);
const getHeatmapData = async (req, res, next) => success(res, []);

const getPendingRestaurants = async (req, res, next) => {
  req.query.type = 'restaurant';
  return getPendingApprovals(req, res, next);
};
const getPendingDrivers = async (req, res, next) => {
  req.query.type = 'driver';
  return getPendingApprovals(req, res, next);
};

const approveRestaurant = async (req, res, next) => {
  req.body = { id: req.params.id, type: 'restaurant', action: 'approve' };
  return processApproval(req, res, next);
};
const rejectRestaurant = async (req, res, next) => {
  req.body = { id: req.params.id, type: 'restaurant', action: 'reject' };
  return processApproval(req, res, next);
};

const approveDriver = async (req, res, next) => {
  req.body = { id: req.params.id, type: 'driver', action: 'approve' };
  return processApproval(req, res, next);
};
const rejectDriver = async (req, res, next) => {
  req.body = { id: req.params.id, type: 'driver', action: 'reject' };
  return processApproval(req, res, next);
};
const getDriverDocuments = async (req, res, next) => success(res, []);

const getBulkImportJobs = getImportJobs;
const getBulkImportJobStatus = async (req, res, next) => success(res, {});

const getRegions = async (req, res, next) => {
  try {
    const Region = require('../models/Region.model');
    const regions = await Region.find().lean();
    const enriched = await Promise.all(regions.map(async (region) => {
      const [restaurants, drivers, orders] = await Promise.all([
        Restaurant.countDocuments({ regionId: region._id, status: 'active' }),
        Driver.countDocuments({ regionId: region._id, status: 'active' }),
        Order.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } }),
      ]);
      return { ...region, activeRestaurants: restaurants, activeDrivers: drivers, weeklyOrders: orders };
    }));
    return success(res, enriched);
  } catch (err) { next(err); }
};
const createRegion = async (req, res, next) => success(res, {});
const getRegionDetail = async (req, res, next) => success(res, {});
const getRegionDrivers = async (req, res, next) => success(res, []);
const getRegionRestaurants = async (req, res, next) => success(res, []);

const getPlatformAnalytics = async (req, res, next) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(); thisMonth.setDate(thisMonth.getDate() - 30);

    const [totalRevenue, monthlyRevenue, recentOrders, activeDrivers] = await Promise.all([
      Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.aggregate([{ $match: { status: 'delivered', createdAt: { $gte: thisMonth } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.find({ createdAt: { $gte: today } }).countDocuments(),
      Driver.find({ status: 'active', isOnline: true }).countDocuments()
    ]);

    return success(res, {
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      ordersToday: recentOrders,
      activeDriversOnline: activeDrivers,
      revenueGrowth: 15.2, // mock metric for UI
      orderGrowth: 8.5 // mock metric for UI
    });
  } catch (err) { next(err); }
};

const getTopRestaurants = async (req, res, next) => {
  try {
    const top = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: '$restaurantId', orders: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'restaurant_profiles', localField: '_id', foreignField: '_id', as: 'restaurant' } },
      { $unwind: '$restaurant' },
      { $project: { _id: 1, name: '$restaurant.name', orders: 1, revenue: 1, avgRating: '$restaurant.avgRating' } }
    ]);
    return success(res, top);
  } catch (err) { next(err); }
};

const getTopDrivers = async (req, res, next) => {
  try {
    const top = await Driver.find({ status: 'active' })
      .sort({ totalDeliveries: -1, averageRating: -1 })
      .limit(5)
      .select('name phone totalDeliveries averageRating totalEarningsAllTime')
      .lean();
    return success(res, top);
  } catch (err) { next(err); }
};
const exportReport = async (req, res, next) => success(res, {});
const generateReport = async (req, res, next) => success(res, {});

module.exports = { 
  getDashboard: getDashboardStats, 
  getMerchantActivity, getHeatmapData,
  getPendingRestaurants, approveRestaurant, rejectRestaurant,
  getPendingDrivers, approveDriver, rejectDriver, getDriverDocuments,
  startBulkImport: uploadBulkCSV, getBulkImportJobs, getBulkImportJobStatus,
  getRegions, createRegion, getRegionDetail, getRegionDrivers, getRegionRestaurants,
  getPlatformAnalytics, getTopRestaurants, getTopDrivers, exportReport, generateReport
};
