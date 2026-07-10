import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const { data: responseBody } = await api.get('/auth/me');
          setUser({ ...responseBody.data.user, role: responseBody.data.role });
        } catch (error) {
          console.error('Auth initialization failed', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async ({ role, ...credentials }) => {
    const { data: responseBody } = await api.post(`/auth/login/${role}`, credentials);
    const { accessToken, user, role: responseRole } = responseBody.data;
    const userWithRole = { ...user, role: responseRole || role };
    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(userWithRole));
    setUser(userWithRole);
    return userWithRole;
  };

  const register = async ({ role, ...userData }) => {
    const { data: responseBody } = await api.post(`/auth/register/${role}`, userData);
    const { accessToken, user, role: responseRole } = responseBody.data;
    const userWithRole = { ...user, role: responseRole || role };
    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(userWithRole));
    setUser(userWithRole);
    return userWithRole;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
