const mongoose = require('mongoose');
const Driver = require('./src/models/Driver.model');
const RestaurantOwner = require('./src/models/RestaurantOwner.model');
require('dotenv').config();

const updateBalances = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');

    await Driver.findOneAndUpdate({ email: 'driver@test.com' }, {
      $set: { earningsBalance: 1500, totalEarningsAllTime: 1500, 'bankDetails.accountNumber': '123456789' }
    });

    await RestaurantOwner.findOneAndUpdate({ email: 'owner@test.com' }, {
      $set: { earningsBalance: 5000, totalEarningsAllTime: 5000 }
    });

    console.log('Balances updated');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

updateBalances();
