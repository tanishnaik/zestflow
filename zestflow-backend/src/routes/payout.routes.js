'use strict';
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const payoutController = require('../controllers/payout.controller');

// Both Driver and Owner can request and view payouts
const userAuth = [authenticate, requireRole('driver', 'owner')];
const adminAuth = [authenticate, requireRole('admin', 'superadmin', 'super_admin')];

router.get('/', ...userAuth, payoutController.getPayouts);
router.get('/summary', ...userAuth, payoutController.getPayoutSummary);
router.post('/request-withdrawal', ...userAuth, payoutController.requestWithdrawal);

// Admin Routes
router.get('/admin', ...adminAuth, payoutController.adminGetPayouts);
router.post('/admin/:id/approve', ...adminAuth, payoutController.adminApprovePayout);
router.post('/admin/:id/reject', ...adminAuth, payoutController.adminRejectPayout);

module.exports = router;
