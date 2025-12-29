import axios from 'axios';
import { getAuthHeaders } from './auth';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('inventory_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  verifyAdmin: (adminPassword) =>
    api.post('/auth/verify-admin', { adminPassword })
};

export const productsAPI = {
  create: (product) => api.post('/products', product),
  getAll: (date) => api.get('/products', { params: { date } })
};

export const transactionsAPI = {
  create: (transaction) => api.post('/transactions', transaction),
  getAll: (date) => api.get('/transactions', { params: { date } }),
  update: (id, transaction) => api.put(`/transactions/${id}`, transaction),
  delete: (id, data) => api.delete(`/transactions/${id}`, { data })
};

export const productsAdminAPI = {
  update: (id, product) => api.put(`/products/${id}`, product),
  delete: (id, data) => api.delete(`/products/${id}`, { data })
};

export const reportsAPI = {
  getReport: (startDate, endDate) => 
    api.get('/reports', { params: { start_date: startDate, end_date: endDate } })
};

export const adminAPI = {
  changePassword: (newPassword, adminPassword) => 
    api.put('/admin/password', { newPassword, adminPassword }),
  getLoginCredentials: () => api.get('/admin/login-credentials'),
  updateLoginCredentials: (username, password, adminPassword) => 
    api.put('/admin/login-credentials', { username, password, adminPassword })
};

export default api;

