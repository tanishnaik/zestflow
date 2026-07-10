'use strict';
const { success, created, error } = require('../utils/response.utils');
const { uploadToCloudinary } = require('../middleware/upload.middleware');
const RestaurantOwner = require('../models/RestaurantOwner.model');
const MenuItem = require('../models/MenuItem.model');

const getOwnerRestaurantId = async (ownerId) => {
  const owner = await RestaurantOwner.findById(ownerId).select('restaurantId').lean();
  return owner?.restaurantId || null;
};

// ── Get Menu ───────────────────────────────────────────────
const getMenu = async (req, res, next) => {
  try {
    const { restaurantId, category } = req.query;
    if (!restaurantId) return error(res, 'restaurantId is required.', 400);

    const query = { restaurantId };
    if (category) query.category = category;

    const items = await MenuItem.find(query)
      .sort({ category: 1, sortOrder: 1 })
      .lean();

    const grouped = items.reduce((acc, item) => {
      const cat = item.category || 'Uncategorized';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    return success(res, grouped);
  } catch (err) { next(err); }
};

// ── Create Item ────────────────────────────────────────────
const createItem = async (req, res, next) => {
  try {
    const restaurantId = await getOwnerRestaurantId(req.user.id);
    if (!restaurantId) return error(res, 'No restaurant linked.', 404);

    const item = new MenuItem({
      restaurantId,
      ...req.body,
      isAvailable: req.body.isAvailable !== false
    });

    await item.save();
    return created(res, item, 'Menu item created');
  } catch (err) { next(err); }
};

// ── Update Item ────────────────────────────────────────────
const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurantId = await getOwnerRestaurantId(req.user.id);
    if (!restaurantId) return error(res, 'No restaurant linked.', 404);

    const update = { ...req.body };
    delete update.restaurantId; // Prevent reassignment

    const updated = await MenuItem.findOneAndUpdate(
      { _id: id, restaurantId },
      update,
      { new: true, runValidators: true }
    );
    if (!updated) return error(res, 'Menu item not found.', 404);
    
    return success(res, null, 'Menu item updated');
  } catch (err) { next(err); }
};

// ── Delete Item ────────────────────────────────────────────
const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurantId = await getOwnerRestaurantId(req.user.id);
    if (!restaurantId) return error(res, 'No restaurant linked.', 404);

    const deleted = await MenuItem.findOneAndDelete({ _id: id, restaurantId });
    if (!deleted) return error(res, 'Item not found.', 404);
    
    return success(res, null, 'Menu item deleted');
  } catch (err) { next(err); }
};

// ── Toggle Availability ────────────────────────────────────
const toggleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await MenuItem.findById(id);
    if (!item) return error(res, 'Item not found.', 404);

    item.isAvailable = !item.isAvailable;
    await item.save();

    return success(res, { isAvailable: item.isAvailable });
  } catch (err) { next(err); }
};

// ── Reorder Items ──────────────────────────────────────────
const reorderItems = async (req, res, next) => {
  try {
    const { items } = req.body; // [{ id, sortOrder }]
    if (!items?.length) return error(res, 'Items array is required.', 400);

    const ops = items.map(({ id, sortOrder }) => ({
      updateOne: {
        filter: { _id: id },
        update: { sortOrder }
      }
    }));
    
    await MenuItem.bulkWrite(ops);
    return success(res, null, 'Items reordered');
  } catch (err) { next(err); }
};

// ── Get Categories ─────────────────────────────────────────
const getCategories = async (req, res, next) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) return error(res, 'restaurantId is required.', 400);
    
    const categories = await MenuItem.distinct('category', { restaurantId });
    return success(res, categories);
  } catch (err) { next(err); }
};

// ── Add Category ───────────────────────────────────────────
const addCategory = async (req, res, next) => {
  try {
    return success(res, { category: req.body.name }, 'Category ready (add menu items to this category)');
  } catch (err) { next(err); }
};

// ── Upload Item Image ──────────────────────────────────────
const uploadItemImage = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded.', 400);
    const { id } = req.params;
    
    const result = await uploadToCloudinary(req.file.buffer, 'menu-items');
    
    await MenuItem.findByIdAndUpdate(id, { image: result.secure_url });
    return success(res, { imageUrl: result.secure_url }, 'Image uploaded');
  } catch (err) { next(err); }
};

// ── Upload JSON Menu ───────────────────────────────────────
const uploadJSONMenu = async (req, res, next) => {
  try {
    const restaurantId = await getOwnerRestaurantId(req.user.id);
    if (!restaurantId) return error(res, 'No restaurant linked.', 404);

    if (!req.file) return error(res, 'No file uploaded.', 400);

    const jsonString = req.file.buffer.toString('utf8');
    let items;
    try {
      items = JSON.parse(jsonString);
    } catch (e) {
      return error(res, 'Invalid JSON format.', 400);
    }

    if (!Array.isArray(items)) {
      return error(res, 'JSON must contain an array of menu items.', 400);
    }

    // Process items
    let addedCount = 0;
    for (const item of items) {
      if (!item.name || !item.price || !item.category) continue; // Skip invalid

      // Avoid duplicates by name and category
      const existing = await MenuItem.findOne({ restaurantId, name: item.name, category: item.category });
      if (!existing) {
        await MenuItem.create({
          restaurantId,
          name: item.name,
          description: item.description || '',
          price: Number(item.price),
          category: item.category,
          dietType: item.dietType || 'veg',
          isAvailable: item.isAvailable !== false
        });
        addedCount++;
      }
    }

    return success(res, { added: addedCount }, `Successfully added ${addedCount} menu items.`);
  } catch (err) { next(err); }
};

module.exports = {
  getMenu, createItem, updateItem, deleteItem, toggleAvailability,
  reorderItems, getCategories, addCategory, uploadItemImage, uploadJSONMenu
};
