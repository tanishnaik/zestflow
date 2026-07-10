'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadImage } = require('../middleware/upload.middleware');
const customerController = require('../controllers/customer.controller');

const addressSchema = Joi.object({
  label: Joi.string().valid('Home', 'Office', 'Other').required(),
  fullAddress: Joi.string().required(),
  landmark: Joi.string().allow('').optional(),
  city: Joi.string().required(),
  pincode: Joi.string().required(),
  coordinates: Joi.object({
    lat: Joi.number().optional(),
    lng: Joi.number().optional(),
  }).optional(),
  isDefault: Joi.boolean().default(false),
});

const auth = [authenticate, requireRole('customer')];

// Profile
router.get('/profile', ...auth, customerController.getProfile);
router.put('/profile', ...auth, customerController.updateProfile);
router.post('/profile/photo', ...auth, uploadImage.single('photo'), customerController.updatePhoto);

// Addresses
router.get('/profile/addresses', ...auth, customerController.getAddresses);
router.post('/profile/addresses', ...auth, validate(addressSchema), customerController.addAddress);
router.put('/profile/addresses/:addressId', ...auth, validate(addressSchema), customerController.updateAddress);
router.delete('/profile/addresses/:addressId', ...auth, customerController.deleteAddress);
router.patch('/profile/addresses/:addressId/set-default', ...auth, customerController.setDefaultAddress);

// Favorites
router.get('/favorites', ...auth, customerController.getFavorites);
router.post('/favorites/:restaurantId', ...auth, customerController.addFavorite);
router.delete('/favorites/:restaurantId', ...auth, customerController.removeFavorite);

module.exports = router;
