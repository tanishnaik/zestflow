const axios = require('axios');
const API = 'http://localhost:5000/api';

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runDemo() {
  console.log('\n--- 🚀 ZESTFLOW END-TO-END LIVE DEMONSTRATION ---\n');
  const session = Date.now();
  let adminToken, ownerToken, customerToken, driverToken;
  let restaurantId, menuItemId, orderId;

  try {
    // 1. REGISTRATION
    console.log('1️⃣ REGISTERING ACCOUNTS...');
    
    const adminRes = await axios.post(`${API}/auth/register/admin`, {
      name: 'System Admin', email: `admin_${session}@test.com`, phone: `1${session.toString().slice(-9)}`, password: 'password123', adminCode: 'ZESTFLOW_ADMIN_2024'
    });
    adminToken = adminRes.data.data.accessToken;
    console.log(`✅ Admin Registered: ${adminRes.data.data.user.email}`);

    const ownerRes = await axios.post(`${API}/auth/register/owner`, {
      name: 'Test Owner', email: `owner_${session}@test.com`, phone: `2${session.toString().slice(-9)}`, password: 'password123'
    });
    ownerToken = ownerRes.data.data.accessToken;
    console.log(`✅ Owner Registered: ${ownerRes.data.data.user.email}`);
    
    const customerRes = await axios.post(`${API}/auth/register/customer`, {
      name: 'Test Customer', email: `customer_${session}@test.com`, phone: `3${session.toString().slice(-9)}`, password: 'password123'
    });
    customerToken = customerRes.data.data.accessToken;
    console.log(`✅ Customer Registered: ${customerRes.data.data.user.email}`);

    const driverRes = await axios.post(`${API}/auth/register/driver`, {
      name: 'Test Driver', email: `driver_${session}@test.com`, phone: `4${session.toString().slice(-9)}`, password: 'password123'
    });
    driverToken = driverRes.data.data.accessToken;
    console.log(`✅ Driver Registered: ${driverRes.data.data.user.email}`);

    await delay(1000);

    // 2. OWNER SETUP
    console.log('\n2️⃣ OWNER SETS UP RESTAURANT...');
    await axios.put(`${API}/owners/restaurant`, {
      name: `Zesty Bites ${session}`,
      description: 'Amazing automated burgers!',
      cuisineType: 'Burger, Automated',
      contactInfo: { email: `hello_${session}@test.com`, phone: '5555555555' },
      location: { fullAddress: 'Automated Street 1', city: 'Mumbai', pincode: '400001' }
    }, { headers: { Authorization: `Bearer ${ownerToken}` } });

    const getRestoRes = await axios.get(`${API}/owners/restaurant`, { headers: { Authorization: `Bearer ${ownerToken}` } });
    restaurantId = getRestoRes.data.data._id;
    console.log(`✅ Restaurant Created (Draft): ${getRestoRes.data.data.name}`);

    // Add Menu Item
    const menuRes = await axios.post(`${API}/menu`, {
      name: 'E2E Special Burger',
      description: 'Tested perfectly every time.',
      price: 299,
      category: 'Mains'
    }, { headers: { Authorization: `Bearer ${ownerToken}` } });
    menuItemId = menuRes.data.data._id;
    console.log(`✅ Menu Item Added: ${menuRes.data.data.name}`);

    await delay(1000);

    // 3. ADMIN APPROVAL
    console.log('\n3️⃣ ADMIN APPROVES RESTAURANT & DRIVER...');
    await axios.patch(`${API}/admin/approvals/restaurants/${restaurantId}/approve`, {}, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log(`✅ Restaurant Approved and Active!`);

    await axios.patch(`${API}/admin/approvals/drivers/${driverRes.data.data.user._id}/approve`, {}, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log(`✅ Driver Approved!`);

    await delay(1000);

    // 4. CUSTOMER ORDER
    console.log('\n4️⃣ CUSTOMER PLACES AN ORDER...');
    await axios.post(`${API}/customers/profile/addresses`, {
      label: 'Home', fullAddress: 'Flat 101, Test Bldg', city: 'Mumbai', pincode: '400001', isDefault: true
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    console.log(`✅ Customer Address Added`);

    const orderRes = await axios.post(`${API}/orders`, {
      restaurantId,
      items: [{ menuItemId, quantity: 2, priceAtTime: 299 }],
      totalAmount: 598,
      deliveryFee: 40,
      grandTotal: 638,
      paymentMethod: 'cod',
      deliveryAddress: { label: 'Home', fullAddress: 'Flat 101, Test Bldg', city: 'Mumbai', pincode: '400001' }
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    orderId = orderRes.data.data.order._id;
    console.log(`✅ Order Placed! Order ID: ${orderId}`);

    await delay(1000);

    // 5. OWNER ACCEPTS ORDER
    console.log('\n5️⃣ OWNER ACCEPTS ORDER...');
    await axios.patch(`${API}/orders/${orderId}/status`, {
      status: 'preparing'
    }, { headers: { Authorization: `Bearer ${ownerToken}` } });
    console.log(`✅ Order marked as PREPARING (ready for driver)`);

    await delay(1000);

    // 6. DRIVER DELIVERS
    console.log('\n6️⃣ DRIVER CLAIMS & DELIVERS ORDER...');
    
    // First, driver marks themselves online
    await axios.put(`${API}/drivers/status`, {
      isOnline: true, coordinates: [72.8777, 19.0760] // Mumbai
    }, { headers: { Authorization: `Bearer ${driverToken}` } });
    console.log(`✅ Driver went Online`);

    await axios.post(`${API}/drivers/tenders/${orderId}/claim`, {}, { headers: { Authorization: `Bearer ${driverToken}` } });
    console.log(`✅ Driver claimed Order`);

    await axios.patch(`${API}/orders/${orderId}/status`, {
      status: 'out_for_delivery'
    }, { headers: { Authorization: `Bearer ${driverToken}` } });
    console.log(`✅ Driver marked Order as OUT FOR DELIVERY`);

    await axios.patch(`${API}/orders/${orderId}/status`, {
      status: 'delivered'
    }, { headers: { Authorization: `Bearer ${driverToken}` } });
    console.log(`✅ Driver marked Order as DELIVERED`);

    console.log('\n🎉 ALL TESTS PASSED! END-TO-END FLOW VERIFIED SUCCESSFULLY! 🎉\n');

  } catch (err) {
    console.error('\n❌ DEMONSTRATION FAILED!');
    console.error(err.response?.data || err.message);
  }
}

runDemo();
