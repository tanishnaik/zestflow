'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const reviewController = require('../controllers/review.controller');

const reviewSchema = Joi.object({
  orderId: Joi.string().required(),
  restaurantRating: Joi.number().integer().min(1).max(5).required(),
  driverRating: Joi.number().integer().min(1).max(5).optional(),
  restaurantComment: Joi.string().allow('').optional(),
  driverComment: Joi.string().allow('').optional(),
});

router.post('/', authenticate, validate(reviewSchema), reviewController.submitReview);
router.get('/', reviewController.getReviews); // ?restaurantId= or ?driverId=

module.exports = router;
