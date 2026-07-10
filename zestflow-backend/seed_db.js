const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');

const Customer = require('./src/models/Customer.model');
const Driver = require('./src/models/Driver.model');
const RestaurantOwner = require('./src/models/RestaurantOwner.model');
const Admin = require('./src/models/Admin.model');
const Restaurant = require('./src/models/Restaurant.model');
const MenuItem = require('./src/models/MenuItem.model');
const Order = require('./src/models/Order.model');
const Region = require('./src/models/Region.model');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    console.log('Dropping existing database to start fresh...');
    await mongoose.connection.db.dropDatabase();

    const passwordHash = await bcrypt.hash('password123', 10);

    const region = await Region.create({
      name: 'Mumbai Central',
      hubName: 'Mumbai Regional Hub',
      hubLocation: 'Bandra Kurla Complex, Mumbai',
      stats: { activeDrivers: 0, activeRestaurants: 0, ordersToday: 0 },
    });

    await Admin.create({
      name: 'System Admin',
      email: 'admin@zestflow.com',
      phone: '1111111111',
      passwordHash,
      role: 'regional_admin',
      assignedRegionId: region._id,
    });
    console.log('Created Admin');

    const owner = await RestaurantOwner.create({
      name: 'Jane Owner',
      email: 'owner@zestflow.com',
      phone: '2222222222',
      passwordHash,
    });

    const restaurant = await Restaurant.create({
      name: 'Zesty Bites',
      tagline: 'Artisan burgers with Indian zest',
      description: 'The best burgers in town with a zesty twist!',
      cuisineType: 'American',
      cuisineCategories: ['Burgers', 'American', 'Fast Food'],
      ownerId: owner._id,
      regionId: region._id,
      status: 'active',
      address: {
        fullAddress: '101 Zest Avenue, Bandra',
        city: 'Mumbai',
        pincode: '400001',
      },
      coordinates: { type: 'Point', coordinates: [72.8777, 19.0760] },
      coverImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      avgRating: 4.8,
      totalRatings: 128,
      deliveryTimeMin: 25,
      deliveryTimeMax: 35,
      deliveryFee: 40,
      minimumOrderValue: 100,
      tier: 'premium',
    });

    owner.restaurantId = restaurant._id;
    await owner.save();

    const spiceRoute = await Restaurant.create({
      name: 'Spice Route Kitchen',
      tagline: 'Modern Indian comfort food',
      description: 'Curated Indian classics with a contemporary twist.',
      cuisineType: 'Indian',
      cuisineCategories: ['Indian', 'North Indian', 'Biryani'],
      ownerId: owner._id,
      regionId: region._id,
      status: 'active',
      address: {
        fullAddress: '22 Marine Drive',
        city: 'Mumbai',
        pincode: '400002',
      },
      coordinates: { type: 'Point', coordinates: [72.8230, 19.0170] },
      coverImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
      avgRating: 4.6,
      totalRatings: 89,
      deliveryTimeMin: 30,
      deliveryTimeMax: 45,
      deliveryFee: 35,
      minimumOrderValue: 150,
      tier: 'standard',
    });
    console.log('Created Owner and Restaurants');

    const menuItems = await MenuItem.insertMany([
      {
        restaurantId: restaurant._id,
        name: 'Spicy Zest Burger',
        description: 'Our signature spicy chicken burger with house sauce',
        price: 299,
        category: 'Main Course',
        dietType: 'non-veg',
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
      },
      {
        restaurantId: restaurant._id,
        name: 'Zesty Fries',
        description: 'Crispy fries with secret zest seasoning',
        price: 149,
        category: 'Sides',
        dietType: 'veg',
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1573080496219-bfa8612845?w=400',
      },
      {
        restaurantId: restaurant._id,
        name: 'Heritage Thali Bowl',
        description: 'Seasonal vegetables, dal, and artisan bread',
        price: 349,
        category: 'Main Course',
        dietType: 'veg',
        isAvailable: true,
      },
      {
        restaurantId: spiceRoute._id,
        name: 'Butter Chicken Bowl',
        description: 'Slow-cooked butter chicken with jeera rice',
        price: 399,
        category: 'Main Course',
        dietType: 'non-veg',
        isAvailable: true,
      },
    ]);
    console.log('Created Menu Items');

    const customer = await Customer.create({
      name: 'John Customer',
      email: 'customer@zestflow.com',
      phone: '3333333333',
      passwordHash,
      addresses: [{
        label: 'Home',
        fullAddress: 'Flat 502, Skyline Apts, Andheri',
        city: 'Mumbai',
        pincode: '400001',
        coordinates: { lat: 19.1136, lng: 72.8697 },
        isDefault: true,
      }],
    });
    console.log('Created Customer');

    const driver = await Driver.create({
      name: 'Mike Driver',
      email: 'driver@zestflow.com',
      phone: '4444444444',
      passwordHash,
      status: 'active',
      onlineStatus: 'online',
      currentLocation: { lat: 19.0760, lng: 72.8777 },
      vehicleInfo: {
        type: 'bike',
        make: 'Honda',
        model: 'Activa 6G',
        year: '2022',
        licensePlate: 'MH01AB1234',
        color: 'Pearl White',
      },
      documents: [
        { type: 'driving_license', fileUrl: 'https://example.com/dl.pdf', status: 'verified' },
        { type: 'aadhar', fileUrl: 'https://example.com/aadhar.pdf', status: 'verified' },
      ],
      earningsBalance: 1250,
      totalEarningsAllTime: 8500,
      totalDeliveries: 42,
      rating: 4.7,
      ratingCount: 38,
      regionId: region._id,
      bankDetails: {
        accountNumber: '****4521',
        ifsc: 'HDFC0001234',
        bankName: 'HDFC Bank',
      },
    });
    console.log('Created Driver');

    const pendingOwner = await RestaurantOwner.create({
      name: 'Raj Pending',
      email: 'pending@zestflow.com',
      phone: '5555555555',
      passwordHash,
    });
    await Restaurant.create({
      name: 'Pending Palace',
      tagline: 'Awaiting admin approval',
      cuisineType: 'Indian',
      cuisineCategories: ['Indian'],
      ownerId: pendingOwner._id,
      regionId: region._id,
      status: 'pending_approval',
      address: { fullAddress: '88 Pending Lane', city: 'Mumbai', pincode: '400003' },
      coordinates: { type: 'Point', coordinates: [72.8350, 19.0200] },
    });

    await Driver.create({
      name: 'New Driver',
      email: 'newdriver@zestflow.com',
      phone: '6666666666',
      passwordHash,
      status: 'pending_approval',
      documents: [
        { type: 'driving_license', fileUrl: 'https://example.com/new-dl.pdf', status: 'pending' },
      ],
    });

    const orderItems = [
      {
        menuItemId: menuItems[0]._id,
        name: menuItems[0].name,
        price: menuItems[0].price,
        quantity: 2,
        subtotal: 598,
      },
    ];

    await Order.create({
      customerId: customer._id,
      restaurantId: restaurant._id,
      items: orderItems,
      subtotal: 598,
      deliveryFee: 40,
      taxes: 29.9,
      totalAmount: 667.9,
      status: 'preparing',
      paymentStatus: 'pending',
      paymentMethod: 'cod',
      deliveryAddress: customer.addresses[0],
      statusHistory: [
        { status: 'pending', note: 'Order placed' },
        { status: 'preparing', note: 'Restaurant accepted order' },
      ],
    });

    await Order.create({
      customerId: customer._id,
      restaurantId: restaurant._id,
      items: [{
        menuItemId: menuItems[1]._id,
        name: menuItems[1].name,
        price: menuItems[1].price,
        quantity: 1,
        subtotal: 149,
      }],
      subtotal: 149,
      deliveryFee: 40,
      taxes: 7.45,
      totalAmount: 196.45,
      status: 'ready_for_pickup',
      paymentStatus: 'pending',
      paymentMethod: 'cod',
      deliveryAddress: customer.addresses[0],
      statusHistory: [
        { status: 'pending', note: 'Order placed' },
        { status: 'preparing', note: 'Being prepared' },
        { status: 'ready_for_pickup', note: 'Ready for driver pickup' },
      ],
    });

    await Order.create({
      customerId: customer._id,
      restaurantId: restaurant._id,
      driverId: driver._id,
      items: orderItems,
      subtotal: 598,
      deliveryFee: 40,
      taxes: 29.9,
      totalAmount: 667.9,
      status: 'out_for_delivery',
      paymentStatus: 'pending',
      paymentMethod: 'cod',
      deliveryAddress: customer.addresses[0],
      statusHistory: [
        { status: 'pending', note: 'Order placed' },
        { status: 'preparing', note: 'Being prepared' },
        { status: 'ready_for_pickup', note: 'Ready for pickup' },
        { status: 'out_for_delivery', note: 'Driver assigned' },
      ],
    });

    await Order.create({
      customerId: customer._id,
      restaurantId: spiceRoute._id,
      driverId: driver._id,
      items: [{
        menuItemId: menuItems[3]._id,
        name: menuItems[3].name,
        price: menuItems[3].price,
        quantity: 1,
        subtotal: 399,
      }],
      subtotal: 399,
      deliveryFee: 35,
      taxes: 19.95,
      totalAmount: 453.95,
      status: 'delivered',
      paymentStatus: 'paid',
      paymentMethod: 'upi',
      deliveryAddress: customer.addresses[0],
      actualDeliveredAt: new Date(Date.now() - 86400000),
      statusHistory: [{ status: 'delivered', note: 'Delivered successfully' }],
    });

    console.log('\n✅ Database seeded with end-to-end demo data!\n');
    console.log('Demo credentials (password: password123):');
    console.log('  customer@zestflow.com  → Browse, order, track');
    console.log('  owner@zestflow.com     → Dashboard, orders, menu');
    console.log('  driver@zestflow.com    → Tenders (online), active delivery');
    console.log('  admin@zestflow.com     → Approvals, regional hub');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
