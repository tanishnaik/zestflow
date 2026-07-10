import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashRes, restRes] = await Promise.all([
          api.get('/owners/dashboard'),
          api.get('/owners/restaurant'),
        ]);
        setMetrics(getData(dashRes));
        setRestaurant(getData(restRes));
      } catch (error) {
        console.error('Error fetching dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (!metrics) return <div>Failed to load metrics.</div>;

  if (restaurant?.status === 'pending_approval') {
    return (
      <div className="state-panel">
        <span className="material-symbols-outlined state-icon">hourglass_top</span>
        <h2>Pending Admin Review</h2>
        <p>Your restaurant &quot;{restaurant.name}&quot; is awaiting approval. You&apos;ll be notified once it goes live.</p>
      </div>
    );
  }

  return (
    <div className="owner-dashboard flex-col gap-lg">
      <h1 className="headline-md">Main Dashboard</h1>
      <div className="metrics-grid flex gap-md" style={{ flexWrap: 'wrap' }}>
        <div className="metric-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <h3 className="title-lg">Today&apos;s Revenue</h3>
          <p className="display-lg">₹{Math.round(metrics.totalRevenue || 0)}</p>
        </div>
        <div className="metric-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <h3 className="title-lg">Active Orders</h3>
          <p className="display-lg">{metrics.activeOrdersCount || 0}</p>
        </div>
        <div className="metric-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <h3 className="title-lg">Completed Today</h3>
          <p className="display-lg">{metrics.completedOrdersCount || 0}</p>
        </div>
      </div>

      <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
        <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Restaurant Status</h2>
        <div className="flex items-center gap-md">
          <span className="body-md">{restaurant?.name} — </span>
          <span className="label-md" style={{ padding: '6px 16px', borderRadius: 'var(--rounded-full)', background: restaurant?.status === 'active' ? 'var(--color-secondary-container)' : 'var(--color-surface-container)' }}>
            {restaurant?.status === 'active' ? 'ONLINE' : restaurant?.status?.toUpperCase()}
          </span>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
