import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
    adminCode: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...formData };
      if (payload.role !== 'admin' || !payload.adminCode) {
        delete payload.adminCode;
      }
      const user = await register(payload);
      if (user.role === 'customer') navigate('/customer');
      else if (user.role === 'owner') navigate('/owner/onboarding');
      else if (user.role === 'driver') navigate('/driver/tenders');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface)', padding: 'var(--spacing-stack-xl) 0' }}>
      <div className="level-1 flex-col gap-lg" style={{ padding: 'var(--spacing-stack-xl)', borderRadius: 'var(--rounded-xl)', width: '100%', maxWidth: '400px' }}>
        <h1 className="display-lg" style={{ textAlign: 'center' }}>ZestFlow</h1>
        <h2 className="title-lg" style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>Create an account</h2>
        
        {error && <div className="label-md" style={{ color: 'var(--color-error)', backgroundColor: 'var(--color-error-container)', padding: '8px', borderRadius: 'var(--rounded-sm)' }}>{error}</div>}
        
        <form onSubmit={handleRegister} className="flex-col gap-md">
          <div className="flex-col gap-sm">
            <label className="label-md">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}
            >
              <option value="customer">Customer</option>
              <option value="owner">Restaurant Owner</option>
              <option value="driver">Driver</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex-col gap-sm">
            <label className="label-md">Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>

          <div className="flex-col gap-sm">
            <label className="label-md">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="username" style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>

          <div className="flex-col gap-sm">
            <label className="label-md">Phone</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>

          <div className="flex-col gap-sm">
            <label className="label-md">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required autoComplete="new-password" style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
          </div>

          {formData.role === 'admin' && (
            <div className="flex-col gap-sm">
              <label className="label-md">Admin Registration Code</label>
              <input type="text" name="adminCode" value={formData.adminCode} onChange={handleChange} required style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }} />
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 'var(--spacing-stack-md)' }}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="body-md" style={{ textAlign: 'center', marginTop: 'var(--spacing-stack-md)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)' }}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
