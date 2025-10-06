import api, { endpoints, createFormData } from './api';

const authService = {
  // Login user
  login: async (credentials) => {
    const response = await api.post(endpoints.auth.login, credentials);
    return response;
  },

  // Register user
  register: async (userData) => {
    // Handle avatar upload if present
    if (userData.avatar) {
      const formData = createFormData(userData);
      const response = await api.post(endpoints.auth.register, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } else {
      const response = await api.post(endpoints.auth.register, userData);
      return response;
    }
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get(endpoints.auth.me);
    return response;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    // Handle avatar upload if present
    if (profileData.avatar) {
      const formData = createFormData(profileData);
      const response = await api.put(endpoints.auth.profile, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } else {
      const response = await api.put(endpoints.auth.profile, profileData);
      return response;
    }
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.put(endpoints.auth.changePassword, passwordData);
    return response;
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post(endpoints.auth.forgotPassword, { email });
    return response;
  },

  // Google OAuth authentication
  googleAuth: async (idToken) => {
    const response = await api.post(endpoints.auth.google, { idToken });
    return response;
  },

  // Logout user
  logout: async () => {
    const response = await api.post(endpoints.auth.logout);
    return response;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  },

  // Get stored token
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Remove token
  removeToken: () => {
    localStorage.removeItem('token');
  },

  // Set token
  setToken: (token) => {
    localStorage.setItem('token', token);
  },
};

export default authService;
