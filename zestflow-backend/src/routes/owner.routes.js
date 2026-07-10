'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadImage } = require('../middleware/upload.middleware');
const ownerController = require('../controllers/owner.controller');

const auth = [authenticate, requireRole('owner')];

// Onboarding
router.patch('/onboarding/identity', ...auth, ownerController.saveIdentity);
router.patch('/onboarding/location', ...auth, ownerController.saveLocation);
router.patch('/onboarding/menu', ...auth, ownerController.saveInitialMenu);
router.patch('/onboarding/visuals', ...auth, uploadImage.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'bannerImages', maxCount: 5 },
]), ownerController.saveVisuals);
router.get('/onboarding/status', ...auth, ownerController.getOnboardingStatus);

// Dashboard
router.get('/dashboard', ...auth, ownerController.getDashboard);

// Restaurant profile
router.get('/restaurant', ...auth, ownerController.getRestaurant);
router.put('/restaurant', ...auth, ownerController.updateRestaurant);
router.patch('/restaurant/status', ...auth, ownerController.toggleStatus);

// Profile
router.get('/profile', ...auth, ownerController.getProfile);
router.put('/profile', ...auth, ownerController.updateProfile);

// Analytics
router.get('/analytics', ...auth, ownerController.getAnalytics);
router.get('/analytics/top-items', ...auth, ownerController.getTopItems);

// Image upload helper
router.post('/upload-image', ...auth, uploadImage.single('image'), ownerController.uploadImage);

module.exports = router;
