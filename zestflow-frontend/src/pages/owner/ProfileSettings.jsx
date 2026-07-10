import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const ProfileSettings = () => {
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [restaurant, setRestaurant] = useState({ name: '', tagline: '', description: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, restRes] = await Promise.all([
          api.get('/owners/profile'),
          api.get('/owners/restaurant'),
        ]);
        const p = getData(profileRes);
        const r = getData(restRes);
        setProfile({ name: p?.name || '', email: p?.email || '', phone: p?.phone || '' });
        setRestaurant({ name: r?.name || '', tagline: r?.tagline || '', description: r?.description || '' });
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
      await Promise.all([
        api.put('/owners/profile', profile),
        api.put('/owners/restaurant', restaurant),
      ]);
      setMessage('Profile updated successfully');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 className="headline-md" style={{ marginBottom: 'var(--spacing-stack-lg)' }}>Profile & Settings</h1>
      {message && <p className="body-md" style={{ marginBottom: '16px', color: message.includes('success') ? 'var(--color-secondary)' : 'var(--color-error)' }}>{message}</p>}
      <form onSubmit={handleSave} className="flex-col gap-lg">
        <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)' }}>
          <h2 className="title-lg" style={{ marginBottom: '16px' }}>Owner Details</h2>
          {['name', 'email', 'phone'].map((field) => (
            <label key={field} className="flex-col gap-sm" style={{ display: 'flex', marginBottom: '12px' }}>
              <span className="label-md" style={{ textTransform: 'capitalize' }}>{field}</span>
              <input value={profile[field]} onChange={(e) => setProfile({ ...profile, [field]: e.target.value })} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
            </label>
          ))}
        </section>
        <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)' }}>
          <h2 className="title-lg" style={{ marginBottom: '16px' }}>Restaurant Profile</h2>
          {['name', 'tagline'].map((field) => (
            <label key={field} className="flex-col gap-sm" style={{ display: 'flex', marginBottom: '12px' }}>
              <span className="label-md" style={{ textTransform: 'capitalize' }}>{field}</span>
              <input value={restaurant[field]} onChange={(e) => setRestaurant({ ...restaurant, [field]: e.target.value })} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
            </label>
          ))}
          <label className="flex-col gap-sm" style={{ display: 'flex' }}>
            <span className="label-md">Description</span>
            <textarea value={restaurant.description} onChange={(e) => setRestaurant({ ...restaurant, description: e.target.value })} rows={4} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
          </label>
        </section>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>
    </div>
  );
};

export default ProfileSettings;
