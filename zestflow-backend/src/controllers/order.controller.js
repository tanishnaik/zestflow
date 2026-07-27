'use strict';
const { success, error, paginated } = require('../utils/response.utils');
const Order = require('../models/Order.model');
const MenuItem = require('../models/MenuItem.model');
const Restaurant = require('../models/Restaurant.model');

// ── Place Order ────────────────────────────────────────────
const placeOrder = async (req, res, next) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod, specialInstructions } = req.body;
    
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || restaurant.status !== 'active') {
      return error(res, 'Restaurant is unavailable.', 400);
    }

    const itemIds = items.map(i => i.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: itemIds }, restaurantId });

    if (menuItems.length !== items.length) {
      return error(res, 'One or more items are invalid or unavailable.', 400);
    }

    let subtotal = 0;
    const orderItems = items.map(clientItem => {
      const dbItem = menuItems.find(m => m._id.toString() === clientItem.menuItemId);
      const lineTotal = dbItem.price * clientItem.quantity;
      subtotal += lineTotal;
      return {
        menuItemId: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: clientItem.quantity,
        customizations: clientItem.customizations || [],
        subtotal: lineTotal
      };
    });

    if (subtotal < restaurant.minimumOrderValue) {
      return error(res, `Minimum order value is ${restaurant.minimumOrderValue}`, 400);
    }

    const deliveryFee = restaurant.deliveryFee || 0;
    const taxes = subtotal * 0.05; // Flat 5% tax example
    const totalAmount = subtotal + deliveryFee + taxes;

    const order = new Order({
      customerId: req.user.id,
      restaurantId,
      items: orderItems,
      subtotal,
      deliveryFee,
      taxes,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      specialInstructions,
      statusHistory: [{ status: 'pending', note: 'Order placed by customer' }]
    });

    await order.save();

    // Alert restaurant
    const io = req.app.get('io');
    io?.to(`restaurant:${restaurantId}`).emit('tender:new_order', order);

    return success(res, order, 'Order placed successfully', 201);
  } catch (err) { next(err); }
};

// ── Get Customer Orders ────────────────────────────────────
const getCustomerOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = { customerId: req.user.id };
    if (status) {
      if (status === 'active') query.status = { $nin: ['delivered', 'cancelled'] };
      else query.status = status;
    }

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('restaurantId', 'name coverImage')
      .lean();

    const total = await Order.countDocuments(query);
    return paginated(res, orders, total, page, limit);
  } catch (err) { next(err); }
};

// ── Get Restaurant Orders ──────────────────────────────────
const getRestaurantOrders = async (req, res, next) => {
  try {
    let { restaurantId } = req.query;
    
    // If restaurantId not in query, look it up from the owner's profile
    if (!restaurantId && req.user.role === 'owner') {
      const RestaurantOwner = require('../models/RestaurantOwner.model');
      const owner = await RestaurantOwner.findById(req.user.id).select('restaurantId').lean();
      restaurantId = owner?.restaurantId?.toString();
    }
    
    if (!restaurantId) return error(res, 'restaurantId required', 400);

    const { page = 1, limit = 20, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = { restaurantId };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('customerId', 'name phone')
      .populate('driverId', 'name phone')
      .lean();

    const total = await Order.countDocuments(query);
    return paginated(res, orders, total, page, limit);
  } catch (err) { next(err); }
};


// ── Update Order Status ────────────────────────────────────
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    
    const validStatuses = ['confirmed', 'preparing', 'ready_for_pickup', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return error(res, 'Invalid status update by restaurant.', 400);
    }

    const order = await Order.findById(id);
    if (!order) return error(res, 'Order not found.', 404);

    order.status = status;
    order.statusHistory.push({ status, note });
    await order.save();

    const io = req.app.get('io');
    io?.to(`order:${order._id}`).emit('order:status_changed', { status, orderId: order._id, note });

    return success(res, order, `Order marked as ${status}`);
  } catch (err) { next(err); }
};

// ── Get Order by ID ────────────────────────────────────────
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id)
      .populate('restaurantId', 'name address coordinates phone')
      .populate('driverId', 'name phone vehicleInfo currentLocation')
      .lean();

    if (!order) return error(res, 'Order not found.', 404);
    return success(res, order);
  } catch (err) { next(err); }
};

// ── Cancel Order ───────────────────────────────────────────
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ _id: id, customerId: req.user.id });
    if (!order) return error(res, 'Order not found.', 404);
    
    if (order.status !== 'pending') {
      return error(res, 'Order cannot be cancelled at this stage.', 400);
    }
    
    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' });
    await order.save();
    
    return success(res, order, 'Order cancelled successfully');
  } catch (err) { next(err); }
};

// ── Reorder ────────────────────────────────────────────────
const reorder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const oldOrder = await Order.findOne({ _id: id, customerId: req.user.id }).lean();
    if (!oldOrder) return error(res, 'Previous order not found.', 404);
    
    // In a real app, this would just populate a cart in the UI. 
    // Here we'll return the items so the frontend can populate the checkout screen.
    return success(res, { restaurantId: oldOrder.restaurantId, items: oldOrder.items }, 'Ready to reorder');
  } catch (err) { next(err); }
};

// ── Get Driver Location ────────────────────────────────────
const getDriverLocation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate('driverId', 'currentLocation').lean();
    if (!order) return error(res, 'Order not found.', 404);
    
    if (!order.driverId || !order.driverId.currentLocation) {
      return error(res, 'Driver location not available.', 400);
    }
    
    return success(res, order.driverId.currentLocation);
  } catch (err) { next(err); }
};

// ── Validate Cart ──────────────────────────────────────────
const validateCart = async (req, res, next) => {
  try {
    const { restaurantId, items } = req.body;
    
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || restaurant.status !== 'active') {
      return error(res, 'Restaurant is unavailable.', 400);
    }

    const itemIds = items.map(i => i.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: itemIds }, restaurantId });

    if (menuItems.length !== items.length) {
      return error(res, 'One or more items are invalid or unavailable.', 400);
    }
    
    let subtotal = 0;
    items.forEach(clientItem => {
      const dbItem = menuItems.find(m => m._id.toString() === clientItem.menuItemId);
      subtotal += (dbItem.price * clientItem.quantity);
    });

    const deliveryFee = restaurant.deliveryFee || 0;
    const taxes = subtotal * 0.05;
    const totalAmount = subtotal + deliveryFee + taxes;

    return success(res, { subtotal, deliveryFee, taxes, totalAmount, minimumOrderValue: restaurant.minimumOrderValue });
  } catch (err) { next(err); }
};

module.exports = { 
  placeOrder, getCustomerOrders, getRestaurantOrders, updateOrderStatus, getOrderById,
  cancelOrder, reorder, getDriverLocation, validateCart
};
