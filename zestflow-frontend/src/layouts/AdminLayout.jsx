import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const isActive = (path) => location.pathname.includes(path);

  const navLink = (to, label) => (
    <Link
      to={to}
      className="label-md"
      style={{
        color: isActive(to.split('/').pop()) ? 'var(--color-primary-fixed-dim)' : 'inherit',
        textDecoration: 'none',
        fontWeight: isActive(to.split('/').pop()) ? 700 : 500,
      }}
    >
      {label}
    </Link>
  );

  return (
    <div className="admin-layout flex" style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface-container-lowest)' }}>
      <aside style={{ width: '250px', backgroundColor: 'var(--color-inverse-surface)', color: 'var(--color-inverse-on-surface)', padding: 'var(--spacing-stack-lg)', display: 'flex', flexDirection: 'column' }} className="flex-col gap-md">
        <div className="logo title-lg" style={{ marginBottom: 'var(--spacing-stack-lg)' }}>ZestFlow Admin</div>
        {navLink('/admin/dashboard', 'Regional Hub')}
        {navLink('/admin/regional-audit', 'Hub Audit')}
        {navLink('/admin/approvals/restaurants', 'Restaurant Approvals')}
        {navLink('/admin/approvals/drivers', 'Driver Approvals')}
        {navLink('/admin/bulk-import', 'Bulk Import')}
        {navLink('/admin/payouts', 'Payout Requests')}
        {navLink('/admin/analytics', 'Platform Analytics')}
        <button type="button" onClick={handleLogout} className="label-md" style={{ color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0, marginTop: 'auto' }}>
          Logout
        </button>
      </aside>
      <main style={{ flexGrow: 1, padding: 'var(--spacing-stack-xl)' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
