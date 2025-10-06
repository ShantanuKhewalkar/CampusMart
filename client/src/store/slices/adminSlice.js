import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import adminService from '../../services/adminService';

// Async thunks
export const getDashboardStats = createAsyncThunk(
  'admin/getDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await adminService.getDashboardStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const getUsers = createAsyncThunk(
  'admin/getUsers',
  async (params, { rejectWithValue }) => {
    try {
      const response = await adminService.getUsers(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const updateUserStatus = createAsyncThunk(
  'admin/updateUserStatus',
  async ({ userId, statusData }, { rejectWithValue }) => {
    try {
      const response = await adminService.updateUserStatus(userId, statusData);
      return { userId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user status');
    }
  }
);

export const updateUserRole = createAsyncThunk(
  'admin/updateUserRole',
  async ({ userId, role }, { rejectWithValue }) => {
    try {
      const response = await adminService.updateUserRole(userId, { role });
      return { userId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user role');
    }
  }
);

export const getReportedProducts = createAsyncThunk(
  'admin/getReportedProducts',
  async (params, { rejectWithValue }) => {
    try {
      const response = await adminService.getReportedProducts(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reported products');
    }
  }
);

export const handleProductReport = createAsyncThunk(
  'admin/handleProductReport',
  async ({ productId, action, adminNotes }, { rejectWithValue }) => {
    try {
      const response = await adminService.handleProductReport(productId, { action, adminNotes });
      return { productId, action, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to handle product report');
    }
  }
);

export const getSystemLogs = createAsyncThunk(
  'admin/getSystemLogs',
  async (params, { rejectWithValue }) => {
    try {
      const response = await adminService.getSystemLogs(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system logs');
    }
  }
);

export const bulkUserOperations = createAsyncThunk(
  'admin/bulkUserOperations',
  async ({ userIds, action, reason }, { rejectWithValue }) => {
    try {
      const response = await adminService.bulkUserOperations({ userIds, action, reason });
      return { userIds, action, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to perform bulk operations');
    }
  }
);

export const exportData = createAsyncThunk(
  'admin/exportData',
  async ({ type, format }, { rejectWithValue }) => {
    try {
      const response = await adminService.exportData(type, format);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export data');
    }
  }
);

// Initial state
const initialState = {
  // Dashboard
  dashboardStats: {
    users: {},
    products: {},
    chats: {},
    messages: {},
    orders: null,
    recentActivities: {},
    topColleges: [],
    growthTrends: [],
  },
  
  // Users Management
  users: [],
  usersPagination: {
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  
  // Reports
  reportedProducts: [],
  reportsPagination: {
    currentPage: 1,
    totalPages: 1,
    totalReported: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  
  // System Logs
  systemLogs: [],
  logsPagination: {
    currentPage: 1,
    totalPages: 1,
    totalLogs: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  
  // Loading states
  loading: {
    dashboard: false,
    users: false,
    reports: false,
    logs: false,
    userAction: false,
    bulkAction: false,
    export: false,
  },
  
  // Filters
  filters: {
    users: {
      role: 'all',
      college: '',
      isActive: '',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
    reports: {
      sortBy: 'reportCount',
      sortOrder: 'desc',
    },
    logs: {
      type: 'all',
    },
  },
  
  error: null,
};

// Admin slice
const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    // Filters
    setUsersFilter: (state, action) => {
      state.filters.users = { ...state.filters.users, ...action.payload };
    },
    setReportsFilter: (state, action) => {
      state.filters.reports = { ...state.filters.reports, ...action.payload };
    },
    setLogsFilter: (state, action) => {
      state.filters.logs = { ...state.filters.logs, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    
    // Update user in list
    updateUserInList: (state, action) => {
      const { userId, updates } = action.payload;
      const userIndex = state.users.findIndex(u => u._id === userId);
      if (userIndex !== -1) {
        state.users[userIndex] = { ...state.users[userIndex], ...updates };
      }
    },
    
    // Update product in reports list
    updateProductInReports: (state, action) => {
      const { productId, updates } = action.payload;
      const productIndex = state.reportedProducts.findIndex(p => p._id === productId);
      if (productIndex !== -1) {
        state.reportedProducts[productIndex] = { ...state.reportedProducts[productIndex], ...updates };
      }
    },
    
    // Remove product from reports
    removeProductFromReports: (state, action) => {
      const productId = action.payload;
      state.reportedProducts = state.reportedProducts.filter(p => p._id !== productId);
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Get Dashboard Stats
      .addCase(getDashboardStats.pending, (state) => {
        state.loading.dashboard = true;
        state.error = null;
      })
      .addCase(getDashboardStats.fulfilled, (state, action) => {
        state.loading.dashboard = false;
        state.dashboardStats = action.payload.data;
      })
      .addCase(getDashboardStats.rejected, (state, action) => {
        state.loading.dashboard = false;
        state.error = action.payload;
      })
      
      // Get Users
      .addCase(getUsers.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.loading.users = false;
        state.users = action.payload.data.users;
        state.usersPagination = action.payload.data.pagination;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload;
      })
      
      // Update User Status
      .addCase(updateUserStatus.pending, (state) => {
        state.loading.userAction = true;
        state.error = null;
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        state.loading.userAction = false;
        const { userId, data } = action.payload;
        const userIndex = state.users.findIndex(u => u._id === userId);
        if (userIndex !== -1) {
          state.users[userIndex] = data.user;
        }
      })
      .addCase(updateUserStatus.rejected, (state, action) => {
        state.loading.userAction = false;
        state.error = action.payload;
      })
      
      // Update User Role
      .addCase(updateUserRole.pending, (state) => {
        state.loading.userAction = true;
        state.error = null;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.loading.userAction = false;
        const { userId, data } = action.payload;
        const userIndex = state.users.findIndex(u => u._id === userId);
        if (userIndex !== -1) {
          state.users[userIndex] = data.user;
        }
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.loading.userAction = false;
        state.error = action.payload;
      })
      
      // Get Reported Products
      .addCase(getReportedProducts.pending, (state) => {
        state.loading.reports = true;
        state.error = null;
      })
      .addCase(getReportedProducts.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.reportedProducts = action.payload.data.products;
        state.reportsPagination = action.payload.data.pagination;
      })
      .addCase(getReportedProducts.rejected, (state, action) => {
        state.loading.reports = false;
        state.error = action.payload;
      })
      
      // Handle Product Report
      .addCase(handleProductReport.pending, (state) => {
        state.loading.userAction = true;
        state.error = null;
      })
      .addCase(handleProductReport.fulfilled, (state, action) => {
        state.loading.userAction = false;
        const { productId, action: reportAction, data } = action.payload;
        
        if (reportAction === 'remove') {
          state.reportedProducts = state.reportedProducts.filter(p => p._id !== productId);
        } else {
          const productIndex = state.reportedProducts.findIndex(p => p._id === productId);
          if (productIndex !== -1) {
            state.reportedProducts[productIndex] = data.product;
          }
        }
      })
      .addCase(handleProductReport.rejected, (state, action) => {
        state.loading.userAction = false;
        state.error = action.payload;
      })
      
      // Get System Logs
      .addCase(getSystemLogs.pending, (state) => {
        state.loading.logs = true;
        state.error = null;
      })
      .addCase(getSystemLogs.fulfilled, (state, action) => {
        state.loading.logs = false;
        state.systemLogs = action.payload.data.logs;
        state.logsPagination = action.payload.data.pagination;
      })
      .addCase(getSystemLogs.rejected, (state, action) => {
        state.loading.logs = false;
        state.error = action.payload;
      })
      
      // Bulk User Operations
      .addCase(bulkUserOperations.pending, (state) => {
        state.loading.bulkAction = true;
        state.error = null;
      })
      .addCase(bulkUserOperations.fulfilled, (state, action) => {
        state.loading.bulkAction = false;
        // Refresh users list would be better, but for now we'll mark as needing refresh
      })
      .addCase(bulkUserOperations.rejected, (state, action) => {
        state.loading.bulkAction = false;
        state.error = action.payload;
      })
      
      // Export Data
      .addCase(exportData.pending, (state) => {
        state.loading.export = true;
        state.error = null;
      })
      .addCase(exportData.fulfilled, (state) => {
        state.loading.export = false;
      })
      .addCase(exportData.rejected, (state, action) => {
        state.loading.export = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setUsersFilter,
  setReportsFilter,
  setLogsFilter,
  resetFilters,
  updateUserInList,
  updateProductInReports,
  removeProductFromReports,
} = adminSlice.actions;

export default adminSlice.reducer;
