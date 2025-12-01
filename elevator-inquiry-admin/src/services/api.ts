import axios from 'axios';
import { LoginRequest, LoginResponse, ApiResponse, DashboardStats, Inquiry, Motor, User } from '../types';

// Use environment variable or default to local backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.REACT_APP_API_URL || 'http://localhost:5522';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    console.log('Login request:', credentials);
    const response = await api.post('/auth/login', credentials);
    console.log(response.config);
    console.log(response.status);
    console.log(response.data);
    console.log('Login response:', response.data);
    return response.data;
  },

  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// Dashboard API
export const dashboardAPI = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response = await api.get('/api/admin/dashboard');
    return response.data;
  },
};

// Inquiries API
export const inquiriesAPI = {
  getAll: async (page = 1, limit = 10, status?: string): Promise<ApiResponse<{ inquiries: Inquiry[]; pagination: any }>> => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (status) params.append('status', status);
    
    const response = await api.get(`/api/inquiries/all?${params}`);
    return response.data;
  },

  updateStatus: async (id: number, status: string, adminNote?: string): Promise<ApiResponse<Inquiry>> => {
    const response = await api.put(`/api/inquiries/${id}/status`, { status, adminNote });
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Inquiry>> => {
    const response = await api.get(`/api/inquiries/${id}`);
    return response.data;
  },
};

// Motors API
export const motorsAPI = {
  getAll: async (): Promise<Motor[]> => {
    const response = await api.get('/api/admin/motors');
    return response.data;
  },

  create: async (motor: Partial<Motor>): Promise<Motor> => {
    const response = await api.post('/api/admin/motors', motor);
    return response.data;
  },

  update: async (id: number, motor: Partial<Motor>): Promise<Motor> => {
    const response = await api.put(`/admin/motors/${id}`, motor);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/motors/${id}`);
    return response.data;
  },
};

// Sheaves API
export const sheavesAPI = {
  getAll: async (): Promise<any[]> => {
    const response = await api.get('/api/admin/sheaves');
    return response.data;
  },

  create: async (sheave: any): Promise<any> => {
    const response = await api.post('/api/admin/sheaves', sheave);
    return response.data;
  },

  update: async (id: number, sheave: any): Promise<any> => {
    const response = await api.put(`/admin/sheaves/${id}`, sheave);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/sheaves/${id}`);
    return response.data;
  },
};

// Ropes API
export const ropesAPI = {
  getAll: async (): Promise<any[]> => {
    const response = await api.get('/api/admin/ropes');
    return response.data;
  },

  create: async (rope: any): Promise<any> => {
    const response = await api.post('/api/admin/ropes', rope);
    return response.data;
  },

  update: async (id: number, rope: any): Promise<any> => {
    const response = await api.put(`/admin/ropes/${id}`, rope);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/ropes/${id}`);
    return response.data;
  },
};

// Liners API
export const linersAPI = {
  getAll: async (): Promise<any[]> => {
    const response = await api.get('/api/admin/liners');
    return response.data;
  },

  create: async (liner: any): Promise<any> => {
    const response = await api.post('/api/admin/liners', liner);
    return response.data;
  },

  update: async (id: number, liner: any): Promise<any> => {
    const response = await api.put(`/admin/liners/${id}`, liner);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/liners/${id}`);
    return response.data;
  },
};

// Switches API
export const switchesAPI = {
  getAll: async (): Promise<any[]> => {
    const response = await api.get('/api/admin/switches');
    return response.data;
  },

  create: async (switchItem: any): Promise<any> => {
    const response = await api.post('/api/admin/switches', switchItem);
    return response.data;
  },

  update: async (id: number, switchItem: any): Promise<any> => {
    const response = await api.put(`/admin/switches/${id}`, switchItem);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/switches/${id}`);
    return response.data;
  },
};

// Drives API
export const drivesAPI = {
  getAll: async (): Promise<any[]> => {
    const response = await api.get('/api/admin/drives');
    return response.data;
  },

  create: async (drive: any): Promise<any> => {
    const response = await api.post('/api/admin/drives', drive);
    return response.data;
  },

  update: async (id: number, drive: any): Promise<any> => {
    const response = await api.put(`/admin/drives/${id}`, drive);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete(`/admin/drives/${id}`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getAll: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get('/api/admin/users');
    return response.data;
  },

  create: async (user: Partial<User & { password: string }>): Promise<ApiResponse<User>> => {
    const response = await api.post('/api/admin/users', user);
    return response.data;
  },

  update: async (id: number, user: Partial<User & { password?: string }>): Promise<ApiResponse<User>> => {
    const response = await api.put(`/api/admin/users/${id}`, user);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<ApiResponse<User>> => {
    const response = await api.put(`/api/admin/users/${id}/toggle-status`);
    return response.data;
  },
};

export default api;
