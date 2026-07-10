import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getData } from '../../utils/apiHelpers';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '', email: '' });
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState('');

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', fullAddress: '', city: '', pincode: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, addressesRes] = await Promise.all([
        api.get('/customers/profile'),
        api.get('/customers/profile/addresses')
      ]);
      const p = getData(profileRes);
      if (p) setProfile({ name: p.name || '', phone: p.phone || '', email: p.email || '' });
      setAddresses(getData(addressesRes) || []);
    } catch (error) {
      console.error('Error fetching profile data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage('');
    try {
      await api.put('/customers/profile', { name: profile.name, phone: profile.phone });
      setMessage('Profile updated successfully');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newAddress, isDefault: addresses.length === 0 };
      await api.post('/customers/profile/addresses', payload);
      await fetchData();
      setShowAddressForm(false);
      setNewAddress({ label: 'Home', fullAddress: '', city: '', pincode: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.delete(`/customers/profile/addresses/${id}`);
      await fetchData();
    } catch (error) {
      alert('Failed to delete address');
    }
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div className="customer-profile flex-col gap-lg" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="headline-md">My Profile</h1>
      
      {message && <p className="body-md" style={{ color: message.includes('success') ? 'var(--color-secondary)' : 'var(--color-error)' }}>{message}</p>}

      <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
        <h2 className="title-lg" style={{ marginBottom: 'var(--spacing-stack-md)' }}>Personal Details</h2>
        <form onSubmit={handleUpdateProfile} className="flex-col gap-md">
          <div className="flex-col gap-sm">
            <label className="label-md">Email (Cannot be changed)</label>
            <input type="email" value={profile.email} disabled style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)', backgroundColor: 'var(--color-surface-container)' }} />
          </div>
          <div className="flex-col gap-sm">
            <label className="label-md">Full Name</label>
            <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>
          <div className="flex-col gap-sm">
            <label className="label-md">Phone Number</label>
            <input type="tel" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>
          <button type="submit" className="btn-primary" disabled={savingProfile} style={{ width: 'fit-content', marginTop: '8px' }}>
            {savingProfile ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </section>

      <section className="level-1" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-stack-md)' }}>
          <h2 className="title-lg">Saved Addresses</h2>
          {!showAddressForm && (
            <button type="button" className="btn-primary" onClick={() => setShowAddressForm(true)}>+ Add Address</button>
          )}
        </div>

        {showAddressForm && (
          <form onSubmit={handleSaveAddress} className="flex-col gap-sm" style={{ marginBottom: 'var(--spacing-stack-lg)', padding: '16px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}>
            <div className="flex gap-sm">
              <input required placeholder="Label (Home/Office)" value={newAddress.label} onChange={e => setNewAddress({...newAddress, label: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
            </div>
            <input required placeholder="Full Address" value={newAddress.fullAddress} onChange={e => setNewAddress({...newAddress, fullAddress: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
            <div className="flex gap-sm">
              <input required placeholder="City" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
              <input required placeholder="Pincode" value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid var(--color-surface-dim)' }} />
            </div>
            <div className="flex justify-between" style={{ marginTop: '8px' }}>
              <button type="button" onClick={() => setShowAddressForm(false)} className="btn-primary" style={{ backgroundColor: 'transparent', color: 'var(--color-on-surface)', border: '1px solid var(--color-surface-dim)' }}>Cancel</button>
              <button type="submit" className="btn-primary">Save Address</button>
            </div>
          </form>
        )}

        <div className="flex-col gap-md">
          {addresses.map(addr => (
            <div key={addr._id} className="flex justify-between items-center" style={{ padding: '16px', border: '1px solid var(--color-surface-dim)', borderRadius: 'var(--rounded)' }}>
              <div>
                <div className="flex items-center gap-sm" style={{ marginBottom: '4px' }}>
                  <strong className="body-md">{addr.label}</strong>
                  {addr.isDefault && <span className="label-md" style={{ padding: '2px 8px', backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', borderRadius: '4px', fontSize: '12px' }}>Default</span>}
                </div>
                <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>{addr.fullAddress}</p>
                <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>{addr.city}, {addr.pincode}</p>
              </div>
              <button type="button" onClick={() => handleDeleteAddress(addr._id)} className="label-md" style={{ color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer' }}>Delete</button>
            </div>
          ))}
          {addresses.length === 0 && !showAddressForm && <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>No saved addresses.</p>}
        </div>
      </section>
    </div>
  );
};

export default Profile;
