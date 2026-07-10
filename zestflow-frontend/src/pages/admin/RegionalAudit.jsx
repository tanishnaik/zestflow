import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getList } from '../../utils/apiHelpers';

const RegionalAudit = () => {
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await api.get('/admin/regions');
        setRegions(getList(response));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRegions();
  }, []);

  if (loading) return <div>Loading regional hubs...</div>;

  return (
    <div className="regional-audit flex-col gap-lg">
      <header>
        <p className="label-sm" style={{ color: 'var(--color-primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Regional Operations</p>
        <h1 className="display-lg" style={{ marginTop: '8px' }}>Hub Audit</h1>
        <p className="body-md" style={{ color: 'var(--color-on-surface-variant)', marginTop: '8px' }}>Monitor regional performance and hub activity across the platform.</p>
      </header>

      <div className="approval-table">
        <div>
          <h3>Regional Hubs</h3>
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Hub Name</th>
                <th>Location</th>
                <th>Restaurants</th>
                <th>Drivers</th>
                <th>Weekly Orders</th>
              </tr>
            </thead>
            <tbody>
              {regions.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px' }}>No regional hubs configured.</td></tr>
              ) : (
                regions.map((region) => (
                  <tr key={region._id}>
                    <td><strong>{region.name}</strong><br /><small>{region.hubName}</small></td>
                    <td>{region.hubLocation || '—'}</td>
                    <td>{region.activeRestaurants ?? region.stats?.activeRestaurants ?? 0}</td>
                    <td>{region.activeDrivers ?? region.stats?.activeDrivers ?? 0}</td>
                    <td>{region.weeklyOrders ?? 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RegionalAudit;
