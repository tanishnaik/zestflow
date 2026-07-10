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

async function checkAndCreate() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check existing accounts
    const customer = await Customer.findOne({ email: 'customer@zestflow.com' });
    const owner = await RestaurantOwner.findOne({ email: 'owner@zestflow.com' });
    const driver = await Driver.findOne({ email: 'driver@zestflow.com' });
    const admin = await Admin.findOne({ email: 'admin@zestflow.com' });

    console.log('\n=== ACCOUNT STATUS ===');
    console.log('customer@zestflow.com:', customer ? `EXISTS (id: ${customer._id})` : 'MISSING');
    console.log('owner@zestflow.com:', owner ? `EXISTS (id: ${owner._id})` : 'MISSING');
    console.log('driver@zestflow.com:', driver ? `EXISTS (status: ${driver?.status})` : 'MISSING');
    console.log('admin@zestflow.com:', admin ? `EXISTS` : 'MISSING');

    // Check restaurant
    const restaurant = owner ? await Restaurant.findById(owner.restaurantId) : null;
    console.log('Restaurant:', restaurant ? `${restaurant.name} (status: ${restaurant.status})` : 'MISSING');

    // Check menu items
    if (restaurant) {
      const items = await MenuItem.countDocuments({ restaurantId: restaurant._id });
      console.log('Menu items:', items);
    }

    // Check orders
    const orderCount = await Order.countDocuments();
    console.log('Total orders:', orderCount);
    
    const regions = await Region.countDocuments();
    console.log('Regions:', regions);

    // Now create missing data
    const passwordHash = await bcrypt.hash('password123', 10);
    let region = await Region.findOne({ name: 'Mumbai Central' });

    if (!region) {
      region = await Region.create({
        name: 'Mumbai Central',
        hubName: 'Mumbai Regional Hub',
        hubLocation: 'Bandra Kurla Complex, Mumbai',
        stats: { activeDrivers: 0, activeRestaurants: 0, ordersToday: 0 },
      });
      console.log('\nCreated region');
    }

    // Create admin if missing
    if (!admin) {
      await Admin.create({
        name: 'System Admin',
        email: 'admin@zestflow.com',
        phone: '1111111111',
        passwordHash,
        role: 'regional_admin',
        assignedRegionId: region._id,
      });
      console.log('Created admin@zestflow.com');
    }

    // Create owner if missing
    let ownerDoc = owner;
    let restaurantDoc = restaurant;
    if (!ownerDoc) {
      ownerDoc = await RestaurantOwner.create({
        name: 'Jane Owner',
        email: 'owner@zestflow.com',
        phone: '2222222222',
        passwordHash,
      });
      console.log('Created owner@zestflow.com');
    }

    // Create restaurant if missing or draft
    if (!restaurantDoc || restaurantDoc.status === 'draft') {
      if (restaurantDoc && restaurantDoc.status === 'draft') {
        await Restaurant.findByIdAndUpdate(restaurantDoc._id, {
          name: 'Zesty Bites',
          tagline: 'Artisan burgers with Indian zest',
          description: 'The best burgers in town with a zesty twist!',
          cuisineType: 'American',
          cuisineCategories: ['Burgers', 'American', 'Fast Food'],
          ownerId: ownerDoc._id,
          regionId: region._id,
          status: 'active',
          address: { fullAddress: '101 Zest Avenue, Bandra', city: 'Mumbai', pincode: '400001' },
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
        restaurantDoc = await Restaurant.findById(restaurantDoc._id);
        console.log('Updated draft restaurant to active');
      } else {
        restaurantDoc = await Restaurant.create({
          name: 'Zesty Bites',
          tagline: 'Artisan burgers with Indian zest',
          description: 'The best burgers in town with a zesty twist!',
          cuisineType: 'American',
          cuisineCategories: ['Burgers', 'American', 'Fast Food'],
          ownerId: ownerDoc._id,
          regionId: region._id,
          status: 'active',
          address: { fullAddress: '101 Zest Avenue, Bandra', city: 'Mumbai', pincode: '400001' },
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
        console.log('Created restaurant');
      }

      ownerDoc.restaurantId = restaurantDoc._id;
      await ownerDoc.save();
    }

    // Create menu items if none
    const itemCount = await MenuItem.countDocuments({ restaurantId: restaurantDoc._id });
    if (itemCount === 0) {
      await MenuItem.insertMany([
        {
          restaurantId: restaurantDoc._id,
          name: 'Spicy Zest Burger',
          description: 'Our signature spicy chicken burger with house sauce',
          price: 299,
          category: 'Main Course',
          dietType: 'non-veg',
          isAvailable: true,
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
        },
        {
          restaurantId: restaurantDoc._id,
          name: 'Zesty Fries',
          description: 'Crispy fries with secret zest seasoning',
          price: 149,
          category: 'Sides',
          dietType: 'veg',
          isAvailable: true,
          image: 'https://images.unsplash.com/photo-1573080496219-bfa8612845?w=400',
        },
        {
          restaurantId: restaurantDoc._id,
          name: 'Classic Veggie Bowl',
          description: 'Seasonal vegetables, dal, and artisan bread',
          price: 249,
          category: 'Main Course',
          dietType: 'veg',
          isAvailable: true,
          image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
        },
      ]);
      console.log('Created menu items');
    }

    // Create customer if missing
    let customerDoc = customer;
    if (!customerDoc) {
      customerDoc = await Customer.create({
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
      console.log('Created customer@zestflow.com');
    } else if (!customerDoc.addresses || customerDoc.addresses.length === 0) {
      customerDoc.addresses = [{
        label: 'Home',
        fullAddress: 'Flat 502, Skyline Apts, Andheri',
        city: 'Mumbai',
        pincode: '400001',
        coordinates: { lat: 19.1136, lng: 72.8697 },
        isDefault: true,
      }];
      await customerDoc.save();
      console.log('Added address to existing customer');
    }

    // Create driver if missing
    let driverDoc = driver;
    if (!driverDoc) {
      driverDoc = await Driver.create({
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
      console.log('Created driver@zestflow.com');
    } else if (driverDoc.status !== 'active') {
      await Driver.findByIdAndUpdate(driverDoc._id, { status: 'active', onlineStatus: 'online' });
      console.log('Updated driver status to active');
    }

    // Create a pending restaurant for approvals demo
    const pendingCount = await Restaurant.countDocuments({ status: 'pending_approval' });
    if (pendingCount === 0) {
      const pendingOwner = await RestaurantOwner.findOne({ email: 'pending@zestflow.com' }) 
        || await RestaurantOwner.create({
          name: 'Raj Pending',
          email: 'pending@zestflow.com',
          phone: '5555555555',
          passwordHash,
        });
      const pendingRest = await Restaurant.create({
        name: 'Pending Palace',
        tagline: 'Awaiting admin approval',
        cuisineType: 'Indian',
        cuisineCategories: ['Indian'],
        ownerId: pendingOwner._id,
        regionId: region._id,
        status: 'pending_approval',
        address: { fullAddress: '88 Pending Lane', city: 'Mumbai', pincode: '400003' },
      });
      pendingOwner.restaurantId = pendingRest._id;
      await pendingOwner.save();
      console.log('Created pending restaurant for approvals demo');
    }

    // Create a pending driver for approvals demo
    const pendingDriverCount = await Driver.countDocuments({ status: 'pending_approval' });
    if (pendingDriverCount === 0) {
      await Driver.create({
        name: 'New Driver Applicant',
        email: 'newdriver@zestflow.com',
        phone: '6666666666',
        passwordHash,
        status: 'pending_approval',
        documents: [
          { type: 'driving_license', fileUrl: 'https://example.com/new-dl.pdf', status: 'pending' },
        ],
      });
      console.log('Created pending driver for approvals demo');
    }

    // Create some orders if none exist
    const existingOrders = await Order.countDocuments({ customerId: customerDoc._id });
    if (existingOrders === 0) {
      const menuItems = await MenuItem.find({ restaurantId: restaurantDoc._id }).lean();
      if (menuItems.length > 0) {
        // Delivered order (history)
        await Order.create({
          customerId: customerDoc._id,
          restaurantId: restaurantDoc._id,
          driverId: driverDoc._id,
          items: [{ menuItemId: menuItems[0]._id, name: menuItems[0].name, price: menuItems[0].price, quantity: 2, subtotal: menuItems[0].price * 2 }],
          subtotal: menuItems[0].price * 2,
          deliveryFee: 40,
          taxes: menuItems[0].price * 2 * 0.05,
          totalAmount: menuItems[0].price * 2 * 1.05 + 40,
          status: 'delivered',
          paymentStatus: 'paid',
          paymentMethod: 'cod',
          deliveryAddress: customerDoc.addresses[0],
          actualDeliveredAt: new Date(Date.now() - 86400000),
          statusHistory: [
            { status: 'pending', note: 'Order placed' },
            { status: 'preparing', note: 'Being prepared' },
            { status: 'ready_for_pickup', note: 'Ready for pickup' },
            { status: 'out_for_delivery', note: 'Driver assigned' },
            { status: 'delivered', note: 'Delivered successfully' },
          ],
        });

        // Active order - ready for pickup (driver can claim)
        await Order.create({
          customerId: customerDoc._id,
          restaurantId: restaurantDoc._id,
          items: [{ menuItemId: menuItems[1]._id, name: menuItems[1].name, price: menuItems[1].price, quantity: 1, subtotal: menuItems[1].price }],
          subtotal: menuItems[1].price,
          deliveryFee: 40,
          taxes: menuItems[1].price * 0.05,
          totalAmount: menuItems[1].price * 1.05 + 40,
          status: 'ready_for_pickup',
          paymentStatus: 'pending',
          paymentMethod: 'cod',
          deliveryAddress: customerDoc.addresses[0],
          statusHistory: [
            { status: 'pending', note: 'Order placed' },
            { status: 'preparing', note: 'Being prepared' },
            { status: 'ready_for_pickup', note: 'Ready for driver pickup' },
          ],
        });

        console.log('Created sample orders');
      }
    }

    console.log('\n✅ All demo data verified/created!');
    console.log('\nDemo credentials (password: password123):');
    console.log('  customer@zestflow.com  → Customer panel');
    console.log('  owner@zestflow.com     → Owner panel');
    console.log('  driver@zestflow.com    → Driver panel');
    console.log('  admin@zestflow.com     → Admin panel');
    console.log('  admin code: ZESTFLOW_ADMIN_2024');

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

checkAndCreate();
