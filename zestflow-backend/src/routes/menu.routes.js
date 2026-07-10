'use strict';
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadImage } = require('../middleware/upload.middleware');
const menuController = require('../controllers/menu.controller');

const auth = [authenticate, requireRole('owner')];

const menuItemSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('').optional(),
  price: Joi.number().positive().required(),
  category: Joi.string().required(),
  dietType: Joi.string().valid('veg', 'non-veg', 'vegan').default('veg'),
  preparationTimeMinutes: Joi.number().integer().min(1).default(15),
  customizations: Joi.array().optional(),
  sortOrder: Joi.number().integer().default(0),
  isAvailable: Joi.boolean().default(true),
});

// Menu items
router.get('/', menuController.getMenu);  // ?restaurantId=  (public)
router.post('/', ...auth, validate(menuItemSchema), menuController.createItem);
router.put('/:id', ...auth, menuController.updateItem);
router.delete('/:id', ...auth, menuController.deleteItem);
router.patch('/:id/availability', ...auth, menuController.toggleAvailability);
router.patch('/reorder', ...auth, menuController.reorderItems);

// Categories
router.get('/categories', menuController.getCategories);  // ?restaurantId=
router.post('/categories', ...auth, menuController.addCategory);

// Image upload for menu item
router.post('/:id/image', ...auth, uploadImage.single('image'), menuController.uploadItemImage);

// JSON Upload
const multer = require('multer');
const uploadJSON = multer({ storage: multer.memoryStorage() });
router.post('/upload-json', ...auth, uploadJSON.single('file'), menuController.uploadJSONMenu);

module.exports = router;
