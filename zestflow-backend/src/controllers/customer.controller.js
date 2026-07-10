'use strict';
const { success, error } = require('../utils/response.utils');
const { uploadToCloudinary } = require('../middleware/upload.middleware');
const Customer = require('../models/Customer.model');
const Restaurant = require('../models/Restaurant.model');

// ── Get Profile ────────────────────────────────────────────
const getProfile = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id).select('-passwordHash').lean();
    if (!user) return error(res, 'Customer not found.', 404);
    return success(res, user);
  } catch (err) { next(err); }
};

// ── Update Profile ─────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    await Customer.findByIdAndUpdate(req.user.id, { name, phone }, { runValidators: true });
    return success(res, null, 'Profile updated successfully');
  } catch (err) { next(err); }
};

// ── Update Photo ───────────────────────────────────────────
const updatePhoto = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No image file provided.', 400);
    const result = await uploadToCloudinary(req.file.buffer, 'customers/avatars');
    
    await Customer.findByIdAndUpdate(req.user.id, { profilePhoto: result.secure_url });
    return success(res, { photoUrl: result.secure_url }, 'Profile photo updated');
  } catch (err) { next(err); }
};

// ── Addresses ──────────────────────────────────────────────
const getAddresses = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id).select('addresses').lean();
    return success(res, user?.addresses || []);
  } catch (err) { next(err); }
};

const addAddress = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id);
    if (!user) return error(res, 'Customer not found.', 404);

    const newAddress = req.body;

    if (newAddress.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push(newAddress);
    await user.save();
    
    const added = user.addresses[user.addresses.length - 1];
    return success(res, added, 'Address added');
  } catch (err) { next(err); }
};

const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const user = await Customer.findById(req.user.id);
    if (!user) return error(res, 'Customer not found.', 404);

    const address = user.addresses.id(addressId);
    if (!address) return error(res, 'Address not found.', 404);

    if (req.body.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    Object.assign(address, req.body);
    await user.save();

    return success(res, null, 'Address updated');
  } catch (err) { next(err); }
};

const deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    await Customer.findByIdAndUpdate(
      req.user.id,
      { $pull: { addresses: { _id: addressId } } }
    );
    return success(res, null, 'Address deleted');
  } catch (err) { next(err); }
};

const setDefaultAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const user = await Customer.findById(req.user.id);
    if (!user) return error(res, 'Customer not found.', 404);

    const address = user.addresses.id(addressId);
    if (!address) return error(res, 'Address not found.', 404);

    user.addresses.forEach(addr => addr.isDefault = false);
    address.isDefault = true;

    await user.save();
    return success(res, null, 'Default address set');
  } catch (err) { next(err); }
};

// ── Favorites ──────────────────────────────────────────────
const getFavorites = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id)
      .populate('favoriteRestaurantIds', 'name coverImage cuisineType avgRating deliveryTimeMin deliveryTimeMax')
      .lean();
    
    return success(res, user?.favoriteRestaurantIds || []);
  } catch (err) { next(err); }
};

const addFavorite = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    await Customer.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { favoriteRestaurantIds: restaurantId } }
    );
    return success(res, null, 'Added to favorites');
  } catch (err) { next(err); }
};

const removeFavorite = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    await Customer.findByIdAndUpdate(
      req.user.id,
      { $pull: { favoriteRestaurantIds: restaurantId } }
    );
    return success(res, null, 'Removed from favorites');
  } catch (err) { next(err); }
};

module.exports = {
  getProfile, updateProfile, updatePhoto,
  getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress,
  getFavorites, addFavorite, removeFavorite,
};
