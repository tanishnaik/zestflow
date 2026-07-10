import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const OwnerOnboarding = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisineType: '',
    contactEmail: '',
    contactPhone: '',
    fullAddress: '',
    city: '',
    pincode: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        cuisineType: formData.cuisineType,
        contactInfo: {
          email: formData.contactEmail || user.email,
          phone: formData.contactPhone || user.phone
        },
        address: {
          fullAddress: formData.fullAddress,
          city: formData.city,
          pincode: formData.pincode
        }
      };

      await api.put('/owners/restaurant', payload);
      navigate('/owner/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create restaurant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-col gap-lg" style={{ padding: 'var(--spacing-stack-lg)', maxWidth: '600px', margin: '0 auto' }}>
      <h1 className="headline-md">Register Your Restaurant</h1>
      <p className="body-md text-on-surface-variant">Complete your profile to start receiving orders.</p>

      {error && <div className="label-md" style={{ color: 'var(--color-error)', backgroundColor: 'var(--color-error-container)', padding: '8px', borderRadius: 'var(--rounded-sm)' }}>{error}</div>}

      <form onSubmit={handleSubmit} className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-xl)', borderRadius: 'var(--rounded-lg)' }}>
        <h2 className="title-lg">Basic Information</h2>
        
        <div className="flex-col gap-sm">
          <label className="label-md">Restaurant Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
        </div>

        <div className="flex-col gap-sm">
          <label className="label-md">Description</label>
          <textarea name="description" value={formData.description} onChange={handleChange} required rows="3" style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
        </div>

        <div className="flex-col gap-sm">
          <label className="label-md">Cuisine Types (comma separated)</label>
          <input type="text" name="cuisineType" value={formData.cuisineType} onChange={handleChange} required placeholder="Italian, Fast Food, Vegan" style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
        </div>

        <h2 className="title-lg" style={{ marginTop: 'var(--spacing-stack-md)' }}>Location</h2>
        
        <div className="flex-col gap-sm">
          <label className="label-md">Full Address</label>
          <input type="text" name="fullAddress" value={formData.fullAddress} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
        </div>

        <div className="flex gap-md">
          <div className="flex-col gap-sm" style={{ flex: 1 }}>
            <label className="label-md">City</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>
          <div className="flex-col gap-sm" style={{ flex: 1 }}>
            <label className="label-md">Pincode</label>
            <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 'var(--spacing-stack-lg)' }}>
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
};

export default OwnerOnboarding;
