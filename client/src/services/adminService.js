import api, { endpoints, downloadFile } from './api';

const adminService = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    const response = await api.get(endpoints.admin.dashboard);
    return response;
  },

  // Get all users (Admin view)
  getUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.admin.users}?${queryString}` : endpoints.admin.users;
    const response = await api.get(url);
    return response;
  },

  // Update user status
  updateUserStatus: async (userId, statusData) => {
    const response = await api.put(endpoints.users.updateStatus(userId), statusData);
    return response;
  },

  // Update user role
  updateUserRole: async (userId, roleData) => {
    const response = await api.put(endpoints.users.updateRole(userId), roleData);
    return response;
  },

  // Get reported products
  getReportedProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.admin.reports}?${queryString}` : endpoints.admin.reports;
    const response = await api.get(url);
    return response;
  },

  // Handle product report
  handleProductReport: async (productId, actionData) => {
    const response = await api.put(endpoints.admin.handleReport(productId), actionData);
    return response;
  },

  // Get system logs
  getSystemLogs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.admin.logs}?${queryString}` : endpoints.admin.logs;
    const response = await api.get(url);
    return response;
  },

  // Bulk user operations
  bulkUserOperations: async (operationData) => {
    const response = await api.post(endpoints.admin.bulkUsers, operationData);
    return response;
  },

  // Export data
  exportData: async (type, format = 'json') => {
    const params = { format };
    const queryString = new URLSearchParams(params).toString();
    const url = `${endpoints.admin.export(type)}?${queryString}`;
    
    if (format === 'csv') {
      // For CSV, download as file
      const filename = `${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
      return downloadFile(url, filename);
    } else {
      // For JSON, return data
      const response = await api.get(url);
      return response;
    }
  },

  // Get user activity logs
  getUserActivityLogs: async (userId, params = {}) => {
    const searchParams = {
      userId,
      type: 'user_activity',
      ...params,
    };
    return adminService.getSystemLogs(searchParams);
  },

  // Get product activity logs
  getProductActivityLogs: async (params = {}) => {
    const searchParams = {
      type: 'product_activity',
      ...params,
    };
    return adminService.getSystemLogs(searchParams);
  },

  // Activate multiple users
  activateUsers: async (userIds, reason = '') => {
    return adminService.bulkUserOperations({
      userIds,
      action: 'activate',
      reason,
    });
  },

  // Deactivate multiple users
  deactivateUsers: async (userIds, reason = '') => {
    return adminService.bulkUserOperations({
      userIds,
      action: 'deactivate',
      reason,
    });
  },

  // Promote users to seller
  promoteToSeller: async (userIds, reason = '') => {
    return adminService.bulkUserOperations({
      userIds,
      action: 'promote_to_seller',
      reason,
    });
  },

  // Approve product report
  approveProductReport: async (productId, adminNotes = '') => {
    return adminService.handleProductReport(productId, {
      action: 'approve',
      adminNotes,
    });
  },

  // Remove reported product
  removeReportedProduct: async (productId, adminNotes = '') => {
    return adminService.handleProductReport(productId, {
      action: 'remove',
      adminNotes,
    });
  },

  // Warn for reported product
  warnReportedProduct: async (productId, adminNotes = '') => {
    return adminService.handleProductReport(productId, {
      action: 'warn',
      adminNotes,
    });
  },
};

export default adminService;
