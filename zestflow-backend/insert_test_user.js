require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('./src/models/Customer.model');
const { connectDB } = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function insertTestUser() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    const email = 'testuser@zestflow.com';
    const existing = await Customer.findOne({ email });
    if (existing) {
      console.log('Test user already exists.');
    } else {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('password123', salt);

      const customer = new Customer({
        name: 'Test Customer',
        email,
        phone: '9876543210',
        passwordHash
      });

      await customer.save();
      console.log('✅ Added 1 test data in users (customers collection).');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error inserting test user:', err);
    process.exit(1);
  }
}

insertTestUser();
