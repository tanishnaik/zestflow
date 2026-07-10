import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const AdminAnalytics = () => {
  const [platformStats, setPlatformStats] = useState(null);
  const [topRestaurants, setTopRestaurants] = useState([]);
  const [topDrivers, setTopDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [statsRes, restRes, driverRes] = await Promise.all([
          api.get('/admin/analytics'),
          api.get('/admin/analytics/top-restaurants'),
          api.get('/admin/analytics/top-drivers')
        ]);
        setPlatformStats(getData(statsRes));
        setTopRestaurants(getData(restRes) || []);
        setTopDrivers(getData(driverRes) || []);
      } catch (error) {
        console.error('Error fetching analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div>Loading analytics...</div>;

  return (
    <div className="admin-analytics flex-col gap-lg">
      <header>
        <p className="label-sm" style={{ color: 'var(--color-primary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>Global Insights</p>
        <h1 className="display-lg">Platform Analytics</h1>
        <p className="body-md" style={{ color: 'var(--color-on-surface-variant)', marginTop: '8px' }}>Monitor platform health, revenue, and top performers.</p>
      </header>

      <div className="stats-grid flex gap-md" style={{ flexWrap: 'wrap' }}>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Total Revenue (All Time)</p>
          <h2 className="headline-md" style={{ color: 'var(--color-primary)' }}>₹{Math.round(platformStats?.totalRevenue || 0).toLocaleString()}</h2>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Revenue (Last 30 Days)</p>
          <h2 className="headline-md">₹{Math.round(platformStats?.monthlyRevenue || 0).toLocaleString()}</h2>
          <span className="label-md" style={{ color: 'var(--color-secondary)' }}>+{platformStats?.revenueGrowth}% from last month</span>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Orders Today</p>
          <h2 className="headline-md">{platformStats?.ordersToday || 0}</h2>
          <span className="label-md" style={{ color: 'var(--color-secondary)' }}>+{platformStats?.orderGrowth}% avg growth</span>
        </div>
        <div className="stat-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Active Drivers Online</p>
          <h2 className="headline-md">{platformStats?.activeDriversOnline || 0}</h2>
        </div>
      </div>

      <div className="flex gap-lg" style={{ flexWrap: 'wrap' }}>
        <section className="level-1" style={{ flex: '1 1 400px', padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Top Performing Restaurants</h2>
          <div className="flex-col gap-sm">
            {topRestaurants.length === 0 ? <p className="body-md">No data available.</p> : topRestaurants.map((rest, i) => (
              <div key={rest._id} className="flex justify-between items-center" style={{ padding: '12px 0', borderBottom: '1px solid var(--color-surface-dim)' }}>
                <div className="flex items-center gap-md">
                  <span className="title-lg" style={{ color: 'var(--color-on-surface-variant)', width: '24px' }}>{i + 1}</span>
                  <div>
                    <h3 className="body-md" style={{ fontWeight: 600 }}>{rest.name}</h3>
                    <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>{rest.orders} orders • {rest.avgRating} ★</p>
                  </div>
                </div>
                <strong className="body-md">₹{Math.round(rest.revenue).toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="level-1" style={{ flex: '1 1 400px', padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Top Delivery Partners</h2>
          <div className="flex-col gap-sm">
            {topDrivers.length === 0 ? <p className="body-md">No data available.</p> : topDrivers.map((driver, i) => (
              <div key={driver._id} className="flex justify-between items-center" style={{ padding: '12px 0', borderBottom: '1px solid var(--color-surface-dim)' }}>
                <div className="flex items-center gap-md">
                  <span className="title-lg" style={{ color: 'var(--color-on-surface-variant)', width: '24px' }}>{i + 1}</span>
                  <div>
                    <h3 className="body-md" style={{ fontWeight: 600 }}>{driver.name}</h3>
                    <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>{driver.totalDeliveries} deliveries • {driver.averageRating} ★</p>
                  </div>
                </div>
                <strong className="body-md">₹{Math.round(driver.totalEarningsAllTime || 0).toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminAnalytics;
