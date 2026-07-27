'use strict';
const app = require('../src/app');
const { connectDB } = require('../src/config/db');

let dbReady;

module.exports = async (req, res) => {
  if (!dbReady) {
    dbReady = connectDB();
  }

  try {
    await dbReady;
  } catch (error) {
    dbReady = null;
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
    });
    return;
  }

  app(req, res);
};
