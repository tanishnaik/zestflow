'use strict';
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { uploadDocument, uploadImage } = require('../middleware/upload.middleware');
const driverController = require('../controllers/driver.controller');

const auth = [authenticate, requireRole('driver')];

// Profile
router.get('/profile', ...auth, driverController.getProfile);
router.put('/profile', ...auth, driverController.updateProfile);
router.post('/profile/photo', ...auth, uploadImage.single('photo'), driverController.updatePhoto);
router.put('/status', ...auth, driverController.toggleOnlineStatus);

// Tenders (available orders)
router.get('/tenders', ...auth, driverController.getAvailableTenders);
router.get('/tenders/stats', ...auth, driverController.getTenderStats);
router.post('/tenders/:orderId/claim', ...auth, driverController.claimOrder);

// Active delivery
router.get('/active-order', ...auth, driverController.getActiveOrder);
router.post('/active-order/:orderId/complete', ...auth, driverController.completeDelivery);
router.post('/location', ...auth, driverController.updateLocation);

// Documents
router.get('/documents', ...auth, driverController.getDocuments);
router.post('/documents', ...auth, uploadDocument.single('file'), driverController.uploadDocument);
router.put('/documents/:docId/reupload', ...auth, uploadDocument.single('file'), driverController.reuploadDocument);

// Vehicle
router.get('/vehicle', ...auth, driverController.getVehicle);
router.put('/vehicle', ...auth, driverController.updateVehicle);
router.post('/vehicle/documents', ...auth, uploadDocument.single('file'), driverController.uploadVehicleDoc);

// Bank Details
router.get('/bank-details', ...auth, driverController.getBankDetails);
router.put('/bank-details', ...auth, driverController.updateBankDetails);

// Analytics / Performance
router.get('/analytics', ...auth, driverController.getAnalytics);

// Support
router.post('/support/ticket', ...auth, driverController.createSupportTicket);
router.get('/support/tickets', ...auth, driverController.getSupportTickets);

module.exports = router;
