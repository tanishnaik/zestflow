'use strict';
const { hashPassword, comparePassword } = require('../utils/password.utils');
const { signToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt.utils');
const { success, created, error } = require('../utils/response.utils');

const Customer = require('../models/Customer.model');
const Driver = require('../models/Driver.model');
const RestaurantOwner = require('../models/RestaurantOwner.model');
const Admin = require('../models/Admin.model');
const Restaurant = require('../models/Restaurant.model');

const VALID_ROLES = ['customer', 'driver', 'owner', 'admin'];

const MODEL_MAP = {
  customer: Customer,
  driver: Driver,
  owner: RestaurantOwner,
  admin: Admin,
};

// ── Helpers ────────────────────────────────────────────────
const buildTokenPayload = (user, role) => ({
  id: user._id.toString(),
  role,
  email: user.email,
});

const createTokenPair = (payload) => ({
  accessToken: signToken(payload),
  refreshToken: signRefreshToken(payload),
});

// ── Register ───────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { role } = req.params;
    if (!VALID_ROLES.includes(role)) {
      return error(res, `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`, 400);
    }

    const { name, email, phone, password, adminCode } = req.body;
    const Model = MODEL_MAP[role];

    // Protect admin registration
    if (role === 'admin') {
      if (adminCode !== process.env.ADMIN_REGISTRATION_CODE) {
        return error(res, 'Invalid admin registration code.', 403);
      }
    }

    // Check duplicates
    const existing = await Model.findOne({ email: email.toLowerCase() });
    if (existing) return error(res, 'An account with this email already exists.', 409);

    const passwordHash = await hashPassword(password);

    let docParams = {
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
    };

    if (role === 'admin') {
      docParams.role = req.body.adminRole || 'regional_admin';
    }

    const user = new Model(docParams);
    await user.save();

    // For owner, create a draft restaurant immediately
    if (role === 'owner') {
      const restaurant = new Restaurant({
        name: 'New Restaurant',
        ownerId: user._id,
        status: 'draft'
      });
      await restaurant.save();

      user.restaurantId = restaurant._id;
      await user.save();
    }

    const payload = buildTokenPayload(user, role);
    const tokens = createTokenPair(payload);

    const safeUser = user.toObject();
    delete safeUser.passwordHash;

    return created(res, { user: safeUser, ...tokens, role }, 'Account created successfully');
  } catch (err) {
    next(err);
  }
};

// ── Login ──────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { role } = req.params;
    if (!VALID_ROLES.includes(role)) {
      return error(res, `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`, 400);
    }

    const { email, password } = req.body;
    const Model = MODEL_MAP[role];

    const user = await Model.findOne({ email: email.toLowerCase() });
    if (!user) return error(res, 'Invalid email or password.', 401);

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) return error(res, 'Invalid email or password.', 401);

    // Drivers must be approved to login
    if (role === 'driver' && user.status === 'rejected') {
      return error(res, 'Your driver account has been rejected. Please contact support.', 403);
    }

    const payload = buildTokenPayload(user, role);
    const tokens = createTokenPair(payload);

    const safeUser = user.toObject();
    delete safeUser.passwordHash;

    return success(res, { user: safeUser, ...tokens, role }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// ── Refresh Token ──────────────────────────────────────────
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return error(res, 'Refresh token required.', 400);

    const decoded = verifyRefreshToken(token);
    const Model = MODEL_MAP[decoded.role];
    const user = await Model.findById(decoded.id);
    if (!user) return error(res, 'User not found.', 404);

    const payload = buildTokenPayload(user, decoded.role);
    const tokens = createTokenPair(payload);

    return success(res, tokens, 'Token refreshed');
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return error(res, 'Invalid or expired refresh token.', 401);
    }
    next(err);
  }
};

// ── Logout ─────────────────────────────────────────────────
const logout = async (req, res) => {
  return success(res, null, 'Logged out successfully');
};

// ── Get Me ─────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    const { id, role } = req.user;
    const Model = MODEL_MAP[role];
    const user = await Model.findById(id).select('-passwordHash').lean();
    if (!user) return error(res, 'User not found.', 404);
    
    return success(res, { user, role });
  } catch (err) {
    next(err);
  }
};

// ── Change Password ────────────────────────────────────────
const changePassword = async (req, res, next) => {
  try {
    const { id, role } = req.user;
    const { currentPassword, newPassword } = req.body;
    const Model = MODEL_MAP[role];
    const user = await Model.findById(id);
    if (!user) return error(res, 'User not found.', 404);

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) return error(res, 'Current password is incorrect.', 400);

    user.passwordHash = await hashPassword(newPassword);
    await user.save();

    return success(res, null, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refreshToken, logout, getMe, changePassword };
