import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DriverLayout = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const isActive = (path) => location.pathname.includes(path);

  React.useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await api.get('/drivers/profile');
        const driver = response.data?.data;
        const isProfilePath = location.pathname.includes('/profile');
        const isDocsPath = location.pathname.includes('/compliance');
        const isVehiclePath = location.pathname.includes('/vehicle');

        if (['pending_approval', 'rejected'].includes(driver?.status)) {
          if (!isProfilePath && !isDocsPath && !isVehiclePath) {
            window.location.href = '/driver/profile';
          }
        }
      } catch (err) {
        console.error('Failed to load driver profile', err);
      }
    };
    checkStatus();
  }, [location.pathname]);

  const navItems = [
    { to: '/driver/tenders', label: 'Tenders', path: '/tenders' },
    { to: '/driver/active', label: 'Active', path: '/active' },
    { to: '/driver/earnings', label: 'Earnings', path: '/earnings' },
    { to: '/driver/compliance', label: 'Docs', path: '/compliance' },
    { to: '/driver/vehicle', label: 'Vehicle', path: '/vehicle' },
    { to: '/driver/profile', label: 'Profile', path: '/profile' },
    { to: '/driver/support', label: 'Support', path: '/support' },
  ];

  return (
    <div className="driver-layout flex-col" style={{ minHeight: '100vh', maxWidth: '500px', margin: '0 auto', backgroundColor: 'var(--color-surface-container-lowest)', borderLeft: '1px solid var(--color-surface-dim)', borderRight: '1px solid var(--color-surface-dim)' }}>
      <header className="flex justify-between items-center" style={{ padding: 'var(--spacing-stack-md)', backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-surface-dim)' }}>
        <div className="logo title-lg">Driver App</div>
      </header>
      <main style={{ flexGrow: 1, padding: 'var(--spacing-stack-md)', overflowY: 'auto' }}>
        <Outlet />
      </main>
      <nav className="driver-nav" style={{ padding: 'var(--spacing-stack-sm) var(--spacing-stack-md)', borderTop: '1px solid var(--color-surface-dim)', backgroundColor: 'var(--color-surface)', display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'space-between' }}>
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="label-md"
            style={{
              color: isActive(item.path) ? 'var(--color-primary)' : 'var(--color-on-surface)',
              textDecoration: 'none',
              fontSize: '12px',
              fontWeight: isActive(item.path) ? 700 : 500,
            }}
          >
            {item.label}
          </Link>
        ))}
        <button type="button" onClick={handleLogout} className="label-md" style={{ color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px' }}>Logout</button>
      </nav>
    </div>
  );
};

export default DriverLayout;
