'use strict';
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { uploadCSV } = require('../middleware/upload.middleware');
const adminController = require('../controllers/admin.controller');

const auth = [authenticate, requireRole('admin')];

// Dashboard
router.get('/dashboard', ...auth, adminController.getDashboard);
router.get('/dashboard/merchant-activity', ...auth, adminController.getMerchantActivity);
router.get('/dashboard/heatmap', ...auth, adminController.getHeatmapData);

// Restaurant Approvals
router.get('/approvals/restaurants', ...auth, adminController.getPendingRestaurants);
router.post('/approvals/restaurants/:id/approve', ...auth, adminController.approveRestaurant);
router.post('/approvals/restaurants/:id/reject', ...auth, adminController.rejectRestaurant);

// Driver Approvals
router.get('/approvals/drivers', ...auth, adminController.getPendingDrivers);
router.post('/approvals/drivers/:id/approve', ...auth, adminController.approveDriver);
router.post('/approvals/drivers/:id/reject', ...auth, adminController.rejectDriver);
router.get('/approvals/drivers/:id/documents', ...auth, adminController.getDriverDocuments);

// Bulk Import
router.post('/bulk-import/upload', ...auth, uploadCSV.single('file'), adminController.startBulkImport);
router.get('/bulk-import/jobs', ...auth, adminController.getBulkImportJobs);
router.get('/bulk-import/jobs/:id', ...auth, adminController.getBulkImportJobStatus);

// Regional Hubs
router.get('/regions', ...auth, adminController.getRegions);
router.post('/regions', ...auth, adminController.createRegion);
router.get('/regions/:id', ...auth, adminController.getRegionDetail);
router.get('/regions/:id/drivers', ...auth, adminController.getRegionDrivers);
router.get('/regions/:id/restaurants', ...auth, adminController.getRegionRestaurants);

// Platform Analytics
router.get('/analytics', ...auth, adminController.getPlatformAnalytics);
router.get('/analytics/top-restaurants', ...auth, adminController.getTopRestaurants);
router.get('/analytics/top-drivers', ...auth, adminController.getTopDrivers);
router.get('/analytics/export', ...auth, adminController.exportReport);

// Generate Report
router.post('/reports/generate', ...auth, adminController.generateReport);

module.exports = router;
