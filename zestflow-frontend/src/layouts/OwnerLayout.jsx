import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const OwnerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await api.get('/owners/profile');
        const owner = response.data?.data;
        const isOnboardingPath = location.pathname === '/owner/onboarding';
        const isPendingPath = location.pathname === '/owner/pending-review';
        
        if (!owner?.restaurantId && !isOnboardingPath) {
          navigate('/owner/onboarding', { replace: true });
          return;
        }
        // Check restaurant status
        if (owner?.restaurantId) {
          const restRes = await api.get('/owners/restaurant');
          const restaurant = restRes.data?.data;
          
          if (restaurant?.status === 'draft') {
            if (!isOnboardingPath) navigate('/owner/onboarding', { replace: true });
          } else if (['pending_approval', 'rejected'].includes(restaurant?.status)) {
            if (!isPendingPath) navigate('/owner/pending-review', { replace: true });
          } else if (['active', 'paused'].includes(restaurant?.status)) {
            if (isOnboardingPath || isPendingPath) navigate('/owner/dashboard', { replace: true });
          }
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };
    checkStatus();
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const isActive = (path) => location.pathname.includes(path);

  const pathFromTo = (to) => to.replace('/owner', '');

  if (loading) return <div>Loading...</div>;

  const navLink = (to, label) => (
    <Link
      to={to}
      className="label-md"
      style={{
        color: isActive(pathFromTo(to)) ? 'var(--color-primary)' : 'var(--color-on-surface)',
        textDecoration: 'none',
        fontWeight: isActive(pathFromTo(to)) ? 700 : 500,
      }}
    >
      {label}
    </Link>
  );

  return (
    <div className="owner-layout flex" style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface-container-lowest)' }}>
      <aside style={{ width: '250px', backgroundColor: 'var(--color-surface)', borderRight: '1px solid var(--color-surface-dim)', padding: 'var(--spacing-stack-lg)' }} className="flex-col gap-md">
        <div className="logo title-lg" style={{ marginBottom: 'var(--spacing-stack-lg)' }}>ZestFlow | Merchant</div>
        {navLink('/owner/dashboard', 'Dashboard')}
        {navLink('/owner/orders', 'Active Orders')}
        {navLink('/owner/menu', 'Menu Management')}
        {navLink('/owner/earnings', 'Earnings & Payouts')}
        {navLink('/owner/analytics', 'Analytics')}
        {navLink('/owner/pending-review', 'Review Status')}
        {navLink('/owner/profile', 'Profile Settings')}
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

export default OwnerLayout;
