import api from './api';

export const getActiveNotices = async () => {
  const response = await api.get('/notices/active');
  return response.data.data;
};

export const getAllNotices = async (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.priority && filters.priority !== 'All') params.priority = filters.priority;
  if (filters.status && filters.status !== 'All') params.status = filters.status;

  const response = await api.get('/notices', { params });
  return response.data.data;
};

export const getNoticeById = async (id) => {
  const response = await api.get(`/notices/${id}`);
  return response.data.data;
};

export const createNotice = async (noticeData) => {
  const response = await api.post('/notices', noticeData);
  return response.data.data;
};

export const updateNotice = async (id, noticeData) => {
  const response = await api.put(`/notices/${id}`, noticeData);
  return response.data.data;
};

export const deleteNotice = async (id) => {
  const response = await api.delete(`/notices/${id}`);
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/notices/stats');
  return response.data.data;
};

