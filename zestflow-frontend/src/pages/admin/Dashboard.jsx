import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setData(getData(response));
      } catch (error) {
        console.error('Error fetching admin dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div>Loading system dashboard...</div>;
  if (!data) return <div>Failed to load metrics.</div>;

  return (
    <div className="admin-dashboard flex-col gap-lg">
      <h1 className="headline-md">Regional Hub Overview</h1>

      <div className="metrics-grid flex gap-md" style={{ flexWrap: 'wrap' }}>
        {[
          { label: 'Total Restaurants', value: data.totalRestaurants },
          { label: 'Active Drivers', value: data.totalDrivers },
          { label: 'Total Customers', value: data.totalCustomers },
          { label: 'Total Orders', value: data.totalOrders },
          { label: 'Orders Today', value: data.ordersToday },
          { label: 'Pending Approvals', value: (data.pendingRestaurants || 0) + (data.pendingDrivers || 0) },
        ].map((metric) => (
          <div key={metric.label} className="metric-card level-1 flex-col gap-sm" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)', flex: '1 1 180px' }}>
            <h3 className="title-lg">{metric.label}</h3>
            <p className="display-lg">{metric.value || 0}</p>
          </div>
        ))}
      </div>

      <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
        <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Queue Status</h2>
        <div className="flex gap-lg" style={{ flexWrap: 'wrap' }}>
          <p className="body-md">Restaurants pending: <strong>{data.pendingRestaurants || 0}</strong></p>
          <p className="body-md">Drivers pending: <strong>{data.pendingDrivers || 0}</strong></p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
