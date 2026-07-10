import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

import CustomerLayout from './layouts/CustomerLayout';
import OwnerLayout from './layouts/OwnerLayout';
import DriverLayout from './layouts/DriverLayout';
import AdminLayout from './layouts/AdminLayout';

import Home from './pages/customer/Home';
import RestaurantDetail from './pages/customer/RestaurantDetail';
import ShoppingBag from './pages/customer/ShoppingBag';
import Checkout from './pages/customer/Checkout';
import OrderTracking from './pages/customer/OrderTracking';
import OrderHistory from './pages/customer/OrderHistory';
import CustomerProfile from './pages/customer/Profile';

import OwnerDashboard from './pages/owner/Dashboard';
import OwnerOrders from './pages/owner/Orders';
import OwnerMenu from './pages/owner/Menu';
import OwnerAnalytics from './pages/owner/Analytics';
import OwnerOnboarding from './pages/owner/Onboarding';
import OwnerPendingReview from './pages/owner/PendingReview';
import OwnerProfileSettings from './pages/owner/ProfileSettings';
import OwnerEarnings from './pages/owner/Earnings';

import DriverTenders from './pages/driver/Tenders';
import DriverActiveTask from './pages/driver/ActiveTask';
import DriverEarnings from './pages/driver/Earnings';
import DriverCompliance from './pages/driver/Compliance';
import DriverVehicle from './pages/driver/Vehicle';
import DriverProfile from './pages/driver/Profile';
import DriverSupport from './pages/driver/Support';

import AdminDashboard from './pages/admin/Dashboard';
import AdminApprovals from './pages/admin/Approvals';
import AdminBulkImport from './pages/admin/BulkImport';
import AdminRegionalAudit from './pages/admin/RegionalAudit';
import AdminAnalytics from './pages/admin/Analytics';
import AdminPayouts from './pages/admin/Payouts';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Navigate to="/customer" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/customer" element={<CustomerLayout />}>
              <Route index element={<Home />} />
              <Route path="restaurant/:id" element={<RestaurantDetail />} />
              <Route path="cart" element={<ShoppingBag />} />
              <Route path="checkout" element={<ProtectedRoute allowedRoles={['customer']}><Checkout /></ProtectedRoute>} />
              <Route path="orders" element={<ProtectedRoute allowedRoles={['customer']}><OrderHistory /></ProtectedRoute>} />
              <Route path="orders/:id" element={<ProtectedRoute allowedRoles={['customer']}><OrderTracking /></ProtectedRoute>} />
              <Route path="profile" element={<ProtectedRoute allowedRoles={['customer']}><CustomerProfile /></ProtectedRoute>} />
            </Route>

            <Route path="/owner" element={<ProtectedRoute allowedRoles={['owner']}><OwnerLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/owner/dashboard" replace />} />
              <Route path="onboarding" element={<OwnerOnboarding />} />
              <Route path="pending-review" element={<OwnerPendingReview />} />
              <Route path="dashboard" element={<OwnerDashboard />} />
              <Route path="orders" element={<OwnerOrders />} />
              <Route path="menu" element={<OwnerMenu />} />
              <Route path="earnings" element={<OwnerEarnings />} />
              <Route path="analytics" element={<OwnerAnalytics />} />
              <Route path="profile" element={<OwnerProfileSettings />} />
            </Route>

            <Route path="/driver" element={<ProtectedRoute allowedRoles={['driver']}><DriverLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/driver/tenders" replace />} />
              <Route path="tenders" element={<DriverTenders />} />
              <Route path="active" element={<DriverActiveTask />} />
              <Route path="earnings" element={<DriverEarnings />} />
              <Route path="compliance" element={<DriverCompliance />} />
              <Route path="vehicle" element={<DriverVehicle />} />
              <Route path="profile" element={<DriverProfile />} />
              <Route path="support" element={<DriverSupport />} />
            </Route>

            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="approvals/restaurants" element={<AdminApprovals type="restaurants" />} />
              <Route path="approvals/drivers" element={<AdminApprovals type="drivers" />} />
              <Route path="bulk-import" element={<AdminBulkImport />} />
              <Route path="payouts" element={<AdminPayouts />} />
              <Route path="regional-audit" element={<AdminRegionalAudit />} />
              <Route path="analytics" element={<AdminAnalytics />} />
            </Route>
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
