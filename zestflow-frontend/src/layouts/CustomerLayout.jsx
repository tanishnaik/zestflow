import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CustomerLayout = () => {
  const { logout, user } = useAuth();
  const { cart } = useCart();
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="customer-layout flex-col" style={{ minHeight: '100vh' }}>
      <header className="flex justify-between items-center" style={{ padding: 'var(--spacing-margin-mobile) var(--spacing-margin-desktop)', backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-surface-dim)' }}>
        <Link to="/customer" className="logo title-lg" style={{ textDecoration: 'none', color: 'inherit' }}>ZestFlow</Link>
        <nav className="flex gap-md items-center">
          <Link to="/customer" className="label-md" style={{ color: 'var(--color-on-surface)', textDecoration: 'none' }}>Home</Link>
          <Link to="/customer/orders" className="label-md" style={{ color: 'var(--color-on-surface)', textDecoration: 'none' }}>Orders</Link>
          <Link to="/customer/profile" className="label-md" style={{ color: 'var(--color-on-surface)', textDecoration: 'none' }}>Profile</Link>
          <Link to="/customer/cart" className="btn-primary" style={{ textDecoration: 'none', position: 'relative' }}>
            Bag{cartCount > 0 ? ` (${cartCount})` : ''}
          </Link>
          {user ? (
            <button type="button" onClick={handleLogout} className="label-md" style={{ color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer' }}>Logout</button>
          ) : (
            <Link to="/login" className="label-md" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>Login</Link>
          )}
        </nav>
      </header>
      <main className="container" style={{ flexGrow: 1, padding: 'var(--spacing-stack-lg) var(--spacing-margin-desktop)' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;
