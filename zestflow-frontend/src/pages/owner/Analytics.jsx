import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/owners/analytics');
        setData(getData(response));
      } catch (error) {
        console.error('Error fetching analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div>Loading analytics...</div>;
  if (!data) return <div>No analytics data available.</div>;

  return (
    <div className="owner-analytics flex-col gap-lg">
      <header>
        <p className="label-sm" style={{ color: 'var(--color-primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Performance Insights</p>
        <h1 className="display-lg" style={{ marginTop: '8px' }}>Analytics</h1>
      </header>

      <div className="flex gap-md" style={{ flexWrap: 'wrap' }}>
        <div className="level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Total Revenue</p>
          <h2 className="headline-md" style={{ color: 'var(--color-primary)' }}>₹{Math.round(data.totalRevenue || 0)}</h2>
        </div>
        <div className="level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Total Orders</p>
          <h2 className="headline-md">{data.totalOrders || 0}</h2>
        </div>
        <div className="level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)', flex: '1 1 200px' }}>
          <p className="label-md" style={{ color: 'var(--color-on-surface-variant)' }}>Avg Order Value</p>
          <h2 className="headline-md">₹{data.avgOrderValue || 0}</h2>
        </div>
      </div>

      <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)' }}>
        <h3 className="headline-sm" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Top Performing Dishes</h3>
        {(data.topItems || []).length === 0 ? (
          <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>No order data yet.</p>
        ) : (
          data.topItems.map((item) => (
            <div key={item.name} className="flex justify-between body-md" style={{ padding: '12px 0', borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span>{item.name}</span>
              <span>{item.count} sold • ₹{Math.round(item.revenue)}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default Analytics;
