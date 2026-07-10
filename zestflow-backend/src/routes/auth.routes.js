'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const authController = require('../controllers/auth.controller');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^[0-9+\-\s]{7,15}$/).required(),
  password: Joi.string().min(6).required(),
  adminCode: Joi.string().optional(), // Only for admin registration
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

// POST /api/auth/register/:role  (customer | driver | owner | admin)
router.post('/register/:role', validate(registerSchema), authController.register);

// POST /api/auth/login/:role
router.post('/login/:role', validate(loginSchema), authController.login);

// POST /api/auth/refresh-token
router.post('/refresh-token', authController.refreshToken);

// POST /api/auth/logout (just a client-side operation, but tracked for any server-side state)
router.post('/logout', authenticate, authController.logout);

// GET /api/auth/me
router.get('/me', authenticate, authController.getMe);

// PUT /api/auth/change-password
router.put('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
