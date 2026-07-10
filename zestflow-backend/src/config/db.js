'use strict';
const mongoose = require('mongoose');

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not defined in environment variables');

    await mongoose.connect(uri);
    console.log('✅ MongoDB connected to:', mongoose.connection.db.databaseName);
    
    // Mongoose handles index creation automatically in development. 
    // In production, `autoIndex: false` might be used and indices built manually.
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    throw err;
  }
}

function getDB() {
  if (mongoose.connection.readyState !== 1) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return mongoose.connection.db; // Only used as a fallback if needed natively
}

module.exports = { connectDB, getDB };
