import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const Vehicle = () => {
  const [vehicle, setVehicle] = useState({ type: 'bike', make: '', model: '', year: '', licensePlate: '', color: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/drivers/vehicle');
        const data = getData(response);
        if (data) setVehicle({ type: 'bike', ...data });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/drivers/vehicle', vehicle);
      setMessage('Vehicle information updated');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading vehicle info...</div>;

  return (
    <div className="driver-vehicle flex-col gap-md">
      <h1 className="headline-sm">Vehicle Information</h1>
      {message && <p className="body-md">{message}</p>}
      <form onSubmit={handleSave} className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)' }}>
        {[
          { key: 'type', label: 'Vehicle Type' },
          { key: 'make', label: 'Make' },
          { key: 'model', label: 'Model' },
          { key: 'year', label: 'Year' },
          { key: 'licensePlate', label: 'License Plate' },
          { key: 'color', label: 'Color' },
        ].map(({ key, label }) => (
          <label key={key} className="flex-col gap-sm" style={{ display: 'flex' }}>
            <span className="label-md">{label}</span>
            <input value={vehicle[key] || ''} onChange={(e) => setVehicle({ ...vehicle, [key]: e.target.value })} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
          </label>
        ))}
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Vehicle'}</button>
      </form>
    </div>
  );
};

export default Vehicle;
