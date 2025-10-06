import axios from 'axios';
import { store } from '../store';
import { logout } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (response) {
      const { status, data } = response;
      
      // Handle authentication errors
      if (status === 401) {
        const message = data?.message || 'Authentication failed';
        
        // Only logout if token is invalid, not for wrong credentials
        if (message.includes('Invalid token') || message.includes('Token is valid but user not found')) {
          store.dispatch(logout());
          store.dispatch(showToast({
            message: 'Session expired. Please login again.',
            type: 'error'
          }));
        }
      }
      
      // Handle server errors
      if (status >= 500) {
        store.dispatch(showToast({
          message: 'Server error. Please try again later.',
          type: 'error'
        }));
      }
      
      // Handle rate limiting
      if (status === 429) {
        store.dispatch(showToast({
          message: 'Too many requests. Please slow down.',
          type: 'warning'
        }));
      }
    } else if (error.code === 'ECONNABORTED') {
      // Handle timeout
      store.dispatch(showToast({
        message: 'Request timeout. Please check your connection.',
        type: 'error'
      }));
    } else if (!error.response) {
      // Handle network errors
      store.dispatch(showToast({
        message: 'Network error. Please check your connection.',
        type: 'error'
      }));
    }
    
    return Promise.reject(error);
  }
);

// Helper function to create FormData for file uploads
export const createFormData = (data) => {
  const formData = new FormData();
  
  Object.keys(data).forEach(key => {
    const value = data[key];
    
    if (value === null || value === undefined) {
      return;
    }
    
    if (Array.isArray(value)) {
      if (value.length > 0 && value[0] instanceof File) {
        // Handle file arrays
        value.forEach(file => {
          formData.append(key, file);
        });
      } else {
        // Handle regular arrays
        formData.append(key, JSON.stringify(value));
      }
    } else if (value instanceof File) {
      formData.append(key, value);
    } else if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value);
    }
  });
  
  return formData;
};

// Helper function to handle file uploads
export const uploadFile = async (url, data, onProgress) => {
  const formData = createFormData(data);
  
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  };
  
  if (onProgress) {
    config.onUploadProgress = (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      onProgress(percentCompleted);
    };
  }
  
  return api.post(url, formData, config);
};

// Helper function to download files
export const downloadFile = async (url, filename) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
    
    return response;
  } catch (error) {
    throw error;
  }
};

// API endpoints
export const endpoints = {
  // Auth
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    me: '/api/auth/me',
    profile: '/api/auth/profile',
    changePassword: '/api/auth/change-password',
    forgotPassword: '/api/auth/forgot-password',
    resetPassword: (token) => `/api/auth/reset-password/${token}`,
    logout: '/api/auth/logout',
  },
  
  // Products
  products: {
    list: '/api/products',
    create: '/api/products',
    createWithImage: '/api/products/add-with-image',
    get: (id) => `/api/products/${id}`,
    update: (id) => `/api/products/${id}`,
    delete: (id) => `/api/products/${id}`,
    like: (id) => `/api/products/${id}/like`,
    myProducts: '/api/products/user/my-products',
    categories: '/api/products/categories',
    userProducts: (userId) => `/api/users/${userId}/products`,
  },
  
  // Users
  users: {
    list: '/api/users',
    get: (id) => `/api/users/${id}`,
    products: (id) => `/api/users/${id}/products`,
    reviews: (id) => `/api/users/${id}/reviews`,
    updateStatus: (id) => `/api/users/${id}/status`,
    updateRole: (id) => `/api/users/${id}/role`,
    stats: '/api/users/stats',
  },
  
  // Chat
  chat: {
    list: '/api/chats',
    create: '/api/chats',
    get: (id) => `/api/chats/${id}`,
    messages: (id) => `/api/chats/${id}/messages`,
    markRead: (id) => `/api/chats/${id}/read`,
    unreadCount: '/api/chats/unread-count',
    editMessage: (chatId, messageId) => `/api/chats/${chatId}/messages/${messageId}`,
    deleteMessage: (chatId, messageId) => `/api/chats/${chatId}/messages/${messageId}`,
  },
  
  // Admin
  admin: {
    dashboard: '/api/admin/dashboard',
    users: '/api/admin/users',
    reports: '/api/admin/reports/products',
    handleReport: (id) => `/api/admin/reports/products/${id}`,
    logs: '/api/admin/logs',
    bulkUsers: '/api/admin/users/bulk',
    export: (type) => `/api/admin/export/${type}`,
  },
};

export default api;
