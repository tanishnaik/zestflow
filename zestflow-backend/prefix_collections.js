const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'src', 'models');

const collectionsMap = {
  'Admin.model.js': 'admin_admins',
  'BulkImportJob.model.js': 'admin_bulk_import_jobs',
  'Region.model.js': 'admin_regions',
  
  'Customer.model.js': 'customer_users',
  'Review.model.js': 'customer_reviews',
  
  'Driver.model.js': 'driver_users',
  'Payout.model.js': 'driver_payouts',
  
  'RestaurantOwner.model.js': 'restaurant_owners',
  'Restaurant.model.js': 'restaurant_profiles',
  'MenuItem.model.js': 'restaurant_menu_items',
  
  'Order.model.js': 'core_orders',
  'OrderItem.model.js': 'core_order_items',
  'Notification.model.js': 'core_notifications'
};

const files = fs.readdirSync(modelsDir);

files.forEach(file => {
  if (collectionsMap[file]) {
    const filePath = path.join(modelsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    const target = collectionsMap[file];
    
    // Replace "timestamps: true" with "timestamps: true, collection: 'target'"
    // Account for optional comma
    content = content.replace(/timestamps:\s*true,?\s*(suppressReservedKeysWarning:\s*true)?/g, (match, p1) => {
        if (p1) {
            return `timestamps: true,\n  collection: '${target}',\n  suppressReservedKeysWarning: true`;
        }
        return `timestamps: true,\n  collection: '${target}'`;
    });
    
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${file} with collection: ${target}`);
  }
});
