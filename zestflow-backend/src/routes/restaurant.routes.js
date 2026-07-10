'use strict';
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const restaurantController = require('../controllers/restaurant.controller');

// Public routes (no auth needed for discovery)
router.get('/', restaurantController.discover);
router.get('/featured', restaurantController.getFeatured);
router.get('/search', restaurantController.search);
router.get('/:id', restaurantController.getById);
router.get('/:id/menu', restaurantController.getMenu);
router.get('/:id/reviews', restaurantController.getReviews);

module.exports = router;
