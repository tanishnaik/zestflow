const axios = require('axios');

async function run() {
  try {
    // 1. Register Owner
    const res1 = await axios.post('http://localhost:5000/api/auth/register/owner', {
      name: 'Test Owner', email: `owner_${Date.now()}@test.com`, phone: '9999999999', password: 'password123'
    });
    console.log('Owner registered:', res1.data.data.user.email);
    const ownerToken = res1.data.data.accessToken;

    // 2. Create Restaurant
    const res2 = await axios.post('http://localhost:5000/api/owners/restaurant', {
      name: 'Test Resto', description: 'desc', cuisineType: ['Test'], 
      contactInfo: { email: 'test@test.com', phone: '9999999999' },
      location: { fullAddress: '123 Test', city: 'Test City', pincode: '123456' }
    }, { headers: { Authorization: `Bearer ${ownerToken}` } });
    console.log('Restaurant created:', res2.data.data.restaurant.name);

    // 3. Register Customer
    const res3 = await axios.post('http://localhost:5000/api/auth/register/customer', {
      name: 'Test Customer', email: `customer_${Date.now()}@test.com`, phone: '8888888888', password: 'password123'
    });
    console.log('Customer registered:', res3.data.data.user.email);
    const customerToken = res3.data.data.accessToken;

    // 4. Fetch Restaurants
    const res4 = await axios.get('http://localhost:5000/api/restaurants');
    console.log('Fetched restaurants:', res4.data.data.restaurants.length);
    
    console.log('All API tests passed successfully!');
  } catch (err) {
    console.error('API Test failed:', err.response?.data || err.message);
  }
}
run();
