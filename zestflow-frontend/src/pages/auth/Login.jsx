import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ email, password, role });
      if (user.role === 'customer') window.location.href = '/customer';
      else if (user.role === 'owner') window.location.href = '/owner/dashboard';
      else if (user.role === 'driver') window.location.href = '/driver/tenders';
      else if (user.role === 'admin') window.location.href = '/admin/dashboard';
      else window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface)' }}>
      <div className="level-1 flex-col gap-lg" style={{ padding: 'var(--spacing-stack-xl)', borderRadius: 'var(--rounded-xl)', width: '100%', maxWidth: '400px' }}>
        <h1 className="display-lg" style={{ textAlign: 'center' }}>ZestFlow</h1>
        <h2 className="title-lg" style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>Sign in to your account</h2>
        
        {error && <div className="label-md" style={{ color: 'var(--color-error)', backgroundColor: 'var(--color-error-container)', padding: '8px', borderRadius: 'var(--rounded-sm)' }}>{error}</div>}
        
        <form onSubmit={handleLogin} className="flex-col gap-md">
          <div className="flex-col gap-sm">
            <label className="label-md">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}
            >
              <option value="customer">Customer</option>
              <option value="owner">Restaurant Owner</option>
              <option value="driver">Driver</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex-col gap-sm">
            <label className="label-md">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              autoComplete="username"
              style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}
            />
          </div>
          <div className="flex-col gap-sm">
            <label className="label-md">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              autoComplete="current-password"
              style={{ padding: '12px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 'var(--spacing-stack-md)' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
        <p className="body-md" style={{ textAlign: 'center', marginTop: 'var(--spacing-stack-md)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--color-primary)' }}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
