'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const orderController = require('../controllers/order.controller');

const placeOrderSchema = Joi.object({
  restaurantId: Joi.string().required(),
  items: Joi.array().items(
    Joi.object({
      menuItemId: Joi.string().required(),
      quantity: Joi.number().integer().min(1).required(),
      customizations: Joi.array().optional(),
    })
  ).min(1).required(),
  deliveryAddress: Joi.object({
    label: Joi.string().optional(),
    fullAddress: Joi.string().required(),
    city: Joi.string().required(),
    pincode: Joi.string().required(),
    coordinates: Joi.object({ lat: Joi.number(), lng: Joi.number() }).optional(),
  }).required(),
  paymentMethod: Joi.string().valid('upi', 'card', 'cod').required(),
  paymentTransactionId: Joi.string().allow('').optional(),
  specialInstructions: Joi.string().allow('').optional(),
});

const customerAuth = [authenticate, requireRole('customer')];
const ownerAuth = [authenticate, requireRole('owner')];

// ── STATIC ROUTES first (must come before /:id to avoid route conflicts) ─────

// Cart validation (no auth needed)
router.post('/validate-cart', orderController.validateCart);

// Customer orders list
router.post('/', ...customerAuth, validate(placeOrderSchema), orderController.placeOrder);
router.get('/my-orders', ...customerAuth, orderController.getCustomerOrders);

// Owner — static path before dynamic /:id
router.get('/restaurant/incoming', ...ownerAuth, orderController.getRestaurantOrders);

// ── DYNAMIC ROUTES ────────────────────────────────────────────────────────────
router.get('/:id', authenticate, orderController.getOrderById);
router.put('/:id/cancel', ...customerAuth, orderController.cancelOrder);
router.post('/:id/reorder', ...customerAuth, orderController.reorder);
router.get('/:id/driver-location', authenticate, orderController.getDriverLocation);
router.put('/:id/status', authenticate, orderController.updateOrderStatus);

module.exports = router;
