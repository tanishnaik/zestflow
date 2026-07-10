import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const DriverProfile = () => {
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [bank, setBank] = useState({ accountNumber: '', ifsc: '', bankName: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, bankRes] = await Promise.all([
          api.get('/drivers/profile'),
          api.get('/drivers/bank-details'),
        ]);
        const p = getData(profileRes);
        const b = getData(bankRes);
        setProfile({ name: p?.name || '', email: p?.email || '', phone: p?.phone || '' });
        setBank({ accountNumber: b?.accountNumber || '', ifsc: b?.ifsc || '', bankName: b?.bankName || '' });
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
    try {
      await Promise.all([
        api.put('/drivers/profile', profile),
        api.put('/drivers/bank-details', bank),
      ]);
      setMessage('Profile saved successfully');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Save failed');
    }
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div className="driver-profile flex-col gap-md">
      <h1 className="headline-sm">Profile Settings</h1>
      {message && <p className="body-md">{message}</p>}
      <form onSubmit={handleSave} className="flex-col gap-lg">
        <section className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg">Personal Info</h2>
          {['name', 'email', 'phone'].map((field) => (
            <label key={field} className="flex-col gap-sm" style={{ display: 'flex' }}>
              <span className="label-md" style={{ textTransform: 'capitalize' }}>{field}</span>
              <input value={profile[field]} onChange={(e) => setProfile({ ...profile, [field]: e.target.value })} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
            </label>
          ))}
        </section>
        <section className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg">Bank Details</h2>
          {['bankName', 'accountNumber', 'ifsc'].map((field) => (
            <label key={field} className="flex-col gap-sm" style={{ display: 'flex' }}>
              <span className="label-md" style={{ textTransform: 'capitalize' }}>{field.replace(/([A-Z])/g, ' $1')}</span>
              <input value={bank[field]} onChange={(e) => setBank({ ...bank, [field]: e.target.value })} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
            </label>
          ))}
        </section>
        <button type="submit" className="btn-primary">Save Changes</button>
      </form>
    </div>
  );
};

export default DriverProfile;
