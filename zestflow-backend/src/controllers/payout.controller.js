'use strict';
const mongoose = require('mongoose');
const { success, error, paginated } = require('../utils/response.utils');
const Payout = require('../models/Payout.model');
const Driver = require('../models/Driver.model');
const RestaurantOwner = require('../models/RestaurantOwner.model');

const getUserModel = (role) => {
  return role === 'owner' ? RestaurantOwner : Driver;
};

const getRoleEnum = (role) => {
  return role === 'owner' ? 'RestaurantOwner' : 'Driver';
};

const getPayouts = async (req, res, next) => {
  try {
    const { status, period, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const userObjId = new mongoose.Types.ObjectId(req.user.id);

    const query = { userId: userObjId, userRole: getRoleEnum(req.user.role) };
    if (status) query.status = status;

    if (period) {
      const start = new Date();
      if (period === 'today') start.setHours(0, 0, 0, 0);
      else if (period === 'week') start.setDate(start.getDate() - 7);
      else if (period === 'month') start.setDate(start.getDate() - 30);
      query.createdAt = { $gte: start };
    }

    const payouts = await Payout.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate({
        path: 'orderId',
        select: 'restaurantId',
        populate: { path: 'restaurantId', select: 'name' }
      })
      .lean();

    const total = await Payout.countDocuments(query);
    return paginated(res, payouts, total, page, limit);
  } catch (err) { next(err); }
};

const getPayoutSummary = async (req, res, next) => {
  try {
    const userObjId = new mongoose.Types.ObjectId(req.user.id);
    const userRoleEnum = getRoleEnum(req.user.role);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const thisWeek = new Date(); thisWeek.setDate(thisWeek.getDate() - 7);
    const thisMonth = new Date(); thisMonth.setDate(thisMonth.getDate() - 30);

    const UserModel = getUserModel(req.user.role);

    const [todayTotal, weekTotal, monthTotal, userDoc] = await Promise.all([
      Payout.aggregate([
        { $match: { userId: userObjId, userRole: userRoleEnum, type: { $ne: 'withdrawal' }, createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payout.aggregate([
        { $match: { userId: userObjId, userRole: userRoleEnum, type: { $ne: 'withdrawal' }, createdAt: { $gte: thisWeek } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payout.aggregate([
        { $match: { userId: userObjId, userRole: userRoleEnum, type: { $ne: 'withdrawal' }, createdAt: { $gte: thisMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      UserModel.findById(req.user.id).select('earningsBalance totalEarningsAllTime').lean()
    ]);

    return success(res, {
      today: todayTotal[0]?.total || 0,
      thisWeek: weekTotal[0]?.total || 0,
      thisMonth: monthTotal[0]?.total || 0,
      availableBalance: userDoc?.earningsBalance || 0,
      lifetimeEarnings: userDoc?.totalEarningsAllTime || 0,
    });
  } catch (err) { next(err); }
};

const requestWithdrawal = async (req, res, next) => {
  try {
    const UserModel = getUserModel(req.user.role);
    const userDoc = await UserModel.findById(req.user.id);

    if (!userDoc || userDoc.earningsBalance <= 0) {
      return error(res, 'No available balance to withdraw.', 400);
    }

    const amount = userDoc.earningsBalance;
    userDoc.earningsBalance = 0;
    await userDoc.save();

    const withdrawal = new Payout({
        userId: req.user.id,
        userRole: getRoleEnum(req.user.role),
        amount,
        type: 'withdrawal',
        status: 'pending', 
    });
    
    await withdrawal.save();
    return success(res, withdrawal, 'Withdrawal request submitted successfully.');
  } catch (err) { next(err); }
};

const adminGetPayouts = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = {};
    if (status) query.status = status;

    const payouts = await Payout.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'name email phone') // Depends on refPath working dynamically
      .lean();

    const total = await Payout.countDocuments(query);
    return paginated(res, payouts, total, page, limit);
  } catch (err) { next(err); }
};

const adminApprovePayout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payout = await Payout.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { status: 'processed' },
      { new: true }
    );
    if (!payout) return error(res, 'Pending payout not found.', 404);
    return success(res, payout, 'Payout approved.');
  } catch (err) { next(err); }
};

const adminRejectPayout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payout = await Payout.findOne({ _id: id, status: 'pending' });
    if (!payout) return error(res, 'Pending payout not found.', 404);

    payout.status = 'failed';
    await payout.save();

    // Refund the user's earnings balance
    const UserModel = payout.userRole === 'RestaurantOwner' ? RestaurantOwner : Driver;
    await UserModel.findByIdAndUpdate(payout.userId, {
      $inc: { earningsBalance: payout.amount }
    });

    return success(res, payout, 'Payout rejected and amount refunded.');
  } catch (err) { next(err); }
};

module.exports = { 
  getPayouts, 
  getPayoutSummary, 
  requestWithdrawal,
  adminGetPayouts,
  adminApprovePayout,
  adminRejectPayout
};
