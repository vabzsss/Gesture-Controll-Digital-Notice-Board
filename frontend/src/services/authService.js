import api from './api';

export const loginAdmin = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.token) {
    localStorage.setItem('admin_token', response.data.token);
    localStorage.setItem('admin_info', JSON.stringify(response.data.admin));
  }
  return response.data;
};

export const getAdminProfile = async () => {
  const response = await api.get('/auth/me');
  return response.data.admin;
};

export const logoutAdmin = () => {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_info');
};

export const getStoredToken = () => {
  return localStorage.getItem('admin_token');
};

export const getStoredAdmin = () => {
  const saved = localStorage.getItem('admin_info');
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
};

