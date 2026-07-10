require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Customer = require('./src/models/Customer.model');
const RestaurantOwner = require('./src/models/RestaurantOwner.model');
const Driver = require('./src/models/Driver.model');
const Admin = require('./src/models/Admin.model');
const Restaurant = require('./src/models/Restaurant.model');
const MenuItem = require('./src/models/MenuItem.model');
const Order = require('./src/models/Order.model');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');

  // Clear existing
  await Customer.deleteMany({});
  await RestaurantOwner.deleteMany({});
  await Driver.deleteMany({});
  await Admin.deleteMany({});
  await Restaurant.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});

  const pHash = await bcrypt.hash('password123', 12);

  // 1. Admin
  await Admin.create({
    name: 'Admin User',
    email: 'admin@test.com',
    passwordHash: pHash,
    role: 'super_admin',
    level: 'superadmin'
  });

  // 2. Owner
  const owner = await RestaurantOwner.create({
    name: 'Demo Owner',
    email: 'owner@test.com',
    passwordHash: pHash,
    role: 'owner',
    phone: '9999999999'
  });

  // 3. Restaurant (Approved)
  const restaurant = await Restaurant.create({
    ownerId: owner._id,
    name: 'Demo Restaurant',
    tagline: 'Best food in town',
    description: 'A great place to eat.',
    cuisineType: 'Italian, Indian',
    cuisineCategories: ['Italian', 'Indian'],
    status: 'active',
    tier: 'premium',
    contactInfo: { email: 'contact@demo.com', phone: '9999999998' },
    address: { fullAddress: '123 Main St', city: 'Mumbai', pincode: '400001', location: { type: 'Point', coordinates: [72.8777, 19.0760] } },
    avgRating: 4.8,
    minimumOrderValue: 100,
    deliveryFee: 40,
    deliveryTimeMin: 20,
    deliveryTimeMax: 35
  });

  owner.restaurantId = restaurant._id;
  await owner.save();

  // 4. Driver (Approved)
  await Driver.create({
    name: 'Demo Driver',
    email: 'driver@test.com',
    passwordHash: pHash,
    role: 'driver',
    phone: '8888888888',
    status: 'active',
    onlineStatus: 'online',
    currentLocation: { lat: 19.0760, lng: 72.8777 }
  });

  // 5. Customer
  await Customer.create({
    name: 'Demo Customer',
    email: 'customer@test.com',
    passwordHash: pHash,
    role: 'customer',
    phone: '7777777777',
    addresses: [{ label: 'Home', fullAddress: '456 Elm St', city: 'Mumbai', pincode: '400002', isDefault: true }]
  });

  console.log('Seeding complete! Use "password123" for all accounts.');
  console.log('Admin: admin@test.com');
  console.log('Owner: owner@test.com');
  console.log('Driver: driver@test.com');
  console.log('Customer: customer@test.com');
  
  mongoose.disconnect();
}

seed();
