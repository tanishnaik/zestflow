const axios = require('axios');
const API = 'http://localhost:5000/api';

async function seed() {
  console.log('Starting seeder...');
  
  try {
    // 1. Create Admin
    const admin = await axios.post(`${API}/auth/register/admin`, {
      name: 'Admin User', email: 'admin@zestflow.com', phone: '1234567890', password: 'password123', adminCode: 'ZESTFLOW_ADMIN_2024'
    });
    console.log('Admin created.');

    // 2. Create Owner
    const owner = await axios.post(`${API}/auth/register/owner`, {
      name: 'Restaurant Owner', email: 'owner@zestflow.com', phone: '2345678901', password: 'password123'
    });
    console.log('Owner created.');
    
    // Create Driver
    const driver = await axios.post(`${API}/auth/register/driver`, {
      name: 'Delivery Driver', email: 'driver@zestflow.com', phone: '3456789012', password: 'password123'
    });
    console.log('Driver created.');
    
    // Create Customer
    const customer = await axios.post(`${API}/auth/register/customer`, {
      name: 'Hungry Customer', email: 'customer@zestflow.com', phone: '4567890123', password: 'password123'
    });
    
    // Add default address for customer
    await axios.post(`${API}/customers/profile/addresses`, {
      label: 'Home', fullAddress: '123 Main St, Apt 4B', city: 'Mumbai', pincode: '400001', isDefault: true
    }, { headers: { Authorization: `Bearer ${customer.data.data.accessToken}` } });
    console.log('Customer and address created.');

    console.log('Seeding complete!');
  } catch (err) {
    console.error('Seeding failed:', err.response?.data || err.message);
  }
}

seed();
