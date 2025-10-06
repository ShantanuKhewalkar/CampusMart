import api, { endpoints } from './api';

const userService = {
  // Get all users (Admin only)
  getUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.users.list}?${queryString}` : endpoints.users.list;
    const response = await api.get(url);
    return response;
  },

  // Get single user
  getUser: async (id) => {
    const response = await api.get(endpoints.users.get(id));
    return response;
  },

  // Get user's products
  getUserProducts: async (id, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.users.products(id)}?${queryString}` : endpoints.users.products(id);
    const response = await api.get(url);
    return response;
  },

  // Get user's reviews
  getUserReviews: async (id, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.users.reviews(id)}?${queryString}` : endpoints.users.reviews(id);
    const response = await api.get(url);
    return response;
  },

  // Update user status (Admin only)
  updateUserStatus: async (id, statusData) => {
    const response = await api.put(endpoints.users.updateStatus(id), statusData);
    return response;
  },

  // Update user role (Admin only)
  updateUserRole: async (id, roleData) => {
    const response = await api.put(endpoints.users.updateRole(id), roleData);
    return response;
  },

  // Get user statistics (Admin only)
  getUserStats: async () => {
    const response = await api.get(endpoints.users.stats);
    return response;
  },

  // Search users
  searchUsers: async (searchTerm, filters = {}) => {
    const params = {
      search: searchTerm,
      ...filters,
    };
    return userService.getUsers(params);
  },

  // Get users by college
  getUsersByCollege: async (college, params = {}) => {
    const searchParams = {
      college,
      ...params,
    };
    return userService.getUsers(searchParams);
  },

  // Get users by role
  getUsersByRole: async (role, params = {}) => {
    const searchParams = {
      role,
      ...params,
    };
    return userService.getUsers(searchParams);
  },
};

export default userService;
