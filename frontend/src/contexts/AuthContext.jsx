import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe, login as loginService, register as registerService, logout as logoutService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await getMe();
          setUser(res.data);
        } catch (error) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (data) => {
    const res = await loginService(data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data);
  };

  const register = async (data) => {
    const res = await registerService(data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data);
  };

  const logout = async () => {
    await logoutService();
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
