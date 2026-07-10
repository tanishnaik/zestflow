const axios = require('axios');

async function setup() {
  try {
    const timestamp = Date.now();
    const ownerEmail = `owner${timestamp}@test.com`;
    const password = 'password123';
    const phone = `555${Math.floor(1000000 + Math.random() * 9000000)}`;

    console.log('1. Registering Owner...');
    const regRes = await axios.post('http://localhost:5000/api/auth/register/owner', {
      name: 'Test Owner',
      email: ownerEmail,
      password,
      phone
    });
    const ownerToken = regRes.data.data.accessToken;

    console.log('2. Completing Onboarding (creates pending restaurant)...');
    await axios.put('http://localhost:5000/api/owners/restaurant', {
      name: `Luigi's Pizza ${timestamp}`,
      description: 'The best pizza in town',
      location: {
        fullAddress: '123 Fake St, City',
        city: 'City',
        pincode: '12345'
      },
      cuisineType: 'Italian'
    }, { headers: { Authorization: `Bearer ${ownerToken}` } });

    console.log('Setup Complete!');
    console.log('Owner Email:', ownerEmail);
    console.log('Owner Password:', password);

  } catch (error) {
    console.error('Setup failed:', error.response?.data || error.message);
  }
}

setup();
