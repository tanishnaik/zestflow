'use strict';
const { verifyToken } = require('../utils/jwt.utils');

module.exports = (io) => {
  // Middleware to authenticate socket connections
  io.use((socket, next) => {
    try {
      // In production, token should come from handshake auth
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }
      
      const decoded = verifyToken(token);
      socket.user = decoded; // { id, role, email }
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id} (${socket.user.role}: ${socket.user.id})`);

    // Join role-specific rooms for broadcasting
    socket.join(`role:${socket.user.role}`);
    
    // Join user-specific room for targeted events (e.g. notifications)
    socket.join(`user:${socket.user.id}`);

    // If owner, they need to join their restaurant's room to receive new order alerts
    if (socket.user.role === 'owner') {
      // Expecting client to emit this once they load their dashboard
      socket.on('join:restaurant', (restaurantId) => {
        socket.join(`restaurant:${restaurantId}`);
        console.log(`🏠 Owner joined restaurant room: ${restaurantId}`);
      });
    }

    // Customers and Drivers join specific order rooms to track status/location
    socket.on('join:order', (orderId) => {
      socket.join(`order:${orderId}`);
      console.log(`📦 User joined order room: ${orderId}`);
    });

    socket.on('leave:order', (orderId) => {
      socket.leave(`order:${orderId}`);
      console.log(`👋 User left order room: ${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};
