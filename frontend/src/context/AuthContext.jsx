import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  loginAdmin,
  logoutAdmin,
  getStoredToken,
  getStoredAdmin,
  getAdminProfile
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(getStoredAdmin());
  const [token, setToken] = useState(getStoredToken());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyExistingAuth = async () => {
      const storedToken = getStoredToken();
      if (storedToken) {
        try {
          const profile = await getAdminProfile();
          setAdmin(profile);
          setToken(storedToken);
        } catch {
          logoutAdmin();
          setAdmin(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    verifyExistingAuth();
  }, []);

  const login = async (email, password) => {
    const data = await loginAdmin(email, password);
    setAdmin(data.admin);
    setToken(data.token);
    return data;
  };

  const logout = () => {
    logoutAdmin();
    setAdmin(null);
    setToken(null);
  };

  const value = {
    admin,
    token,
    isAuthenticated: Boolean(token && admin),
    isLoading,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

