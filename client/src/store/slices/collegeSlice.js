import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import collegeService from '../../services/collegeService';

// Async thunks
export const getColleges = createAsyncThunk(
  'colleges/getColleges',
  async (params, { rejectWithValue }) => {
    try {
      const response = await collegeService.getColleges(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch colleges');
    }
  }
);

export const getCollege = createAsyncThunk(
  'colleges/getCollege',
  async (id, { rejectWithValue }) => {
    try {
      const response = await collegeService.getCollege(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch college');
    }
  }
);

export const registerCollege = createAsyncThunk(
  'colleges/registerCollege',
  async (collegeData, { rejectWithValue }) => {
    try {
      const response = await collegeService.registerCollege(collegeData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to register college');
    }
  }
);

export const updateCollege = createAsyncThunk(
  'colleges/updateCollege',
  async ({ id, collegeData }, { rejectWithValue }) => {
    try {
      const response = await collegeService.updateCollege(id, collegeData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update college');
    }
  }
);

export const verifyCollege = createAsyncThunk(
  'colleges/verifyCollege',
  async (id, { rejectWithValue }) => {
    try {
      const response = await collegeService.verifyCollege(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to verify college');
    }
  }
);

export const getNearbyColleges = createAsyncThunk(
  'colleges/getNearbyColleges',
  async ({ city, state, maxDistance }, { rejectWithValue }) => {
    try {
      const response = await collegeService.getNearbyColleges(city, state, maxDistance);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch nearby colleges');
    }
  }
);

export const getCollegeByEmailDomain = createAsyncThunk(
  'colleges/getCollegeByEmailDomain',
  async (email, { rejectWithValue }) => {
    try {
      const response = await collegeService.getCollegeByEmailDomain(email);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'No college found for this email domain');
    }
  }
);

export const getCollegeStats = createAsyncThunk(
  'colleges/getCollegeStats',
  async (id, { rejectWithValue }) => {
    try {
      const response = await collegeService.getCollegeStats(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch college statistics');
    }
  }
);

export const getCollegeOptions = createAsyncThunk(
  'colleges/getCollegeOptions',
  async (_, { rejectWithValue }) => {
    try {
      const options = await collegeService.getCollegeOptions();
      return options;
    } catch (error) {
      return rejectWithValue('Failed to fetch college options');
    }
  }
);

// Initial state
const initialState = {
  colleges: [],
  currentCollege: null,
  nearbyColleges: [],
  collegeOptions: [],
  collegeStats: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalColleges: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  filters: {
    search: '',
    city: '',
    state: '',
    type: '',
    verified: 'true',
  },
  loading: {
    colleges: false,
    currentCollege: false,
    nearby: false,
    options: false,
    stats: false,
    register: false,
    update: false,
    verify: false,
  },
  error: null,
};

// College slice
const collegeSlice = createSlice({
  name: 'colleges',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    
    clearCurrentCollege: (state) => {
      state.currentCollege = null;
    },
    
    clearNearbyColleges: (state) => {
      state.nearbyColleges = [];
    },
    
    clearCollegeStats: (state) => {
      state.collegeStats = null;
    },
    
    updateCollegeInList: (state, action) => {
      const { id, updates } = action.payload;
      const collegeIndex = state.colleges.findIndex(c => c._id === id);
      if (collegeIndex !== -1) {
        state.colleges[collegeIndex] = { ...state.colleges[collegeIndex], ...updates };
      }
    },
    
    removeCollegeFromList: (state, action) => {
      const id = action.payload;
      state.colleges = state.colleges.filter(c => c._id !== id);
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Get Colleges
      .addCase(getColleges.pending, (state) => {
        state.loading.colleges = true;
        state.error = null;
      })
      .addCase(getColleges.fulfilled, (state, action) => {
        state.loading.colleges = false;
        state.colleges = action.payload.colleges;
        state.pagination = action.payload.pagination;
      })
      .addCase(getColleges.rejected, (state, action) => {
        state.loading.colleges = false;
        state.error = action.payload;
      })
      
      // Get College
      .addCase(getCollege.pending, (state) => {
        state.loading.currentCollege = true;
        state.error = null;
      })
      .addCase(getCollege.fulfilled, (state, action) => {
        state.loading.currentCollege = false;
        state.currentCollege = action.payload.college;
      })
      .addCase(getCollege.rejected, (state, action) => {
        state.loading.currentCollege = false;
        state.error = action.payload;
      })
      
      // Register College
      .addCase(registerCollege.pending, (state) => {
        state.loading.register = true;
        state.error = null;
      })
      .addCase(registerCollege.fulfilled, (state, action) => {
        state.loading.register = false;
        // Add to colleges list if it's not filtered
        if (!state.filters.verified || state.filters.verified === 'false') {
          state.colleges.unshift(action.payload.college);
        }
      })
      .addCase(registerCollege.rejected, (state, action) => {
        state.loading.register = false;
        state.error = action.payload;
      })
      
      // Update College
      .addCase(updateCollege.pending, (state) => {
        state.loading.update = true;
        state.error = null;
      })
      .addCase(updateCollege.fulfilled, (state, action) => {
        state.loading.update = false;
        const updatedCollege = action.payload.college;
        
        // Update in colleges list
        const collegeIndex = state.colleges.findIndex(c => c._id === updatedCollege._id);
        if (collegeIndex !== -1) {
          state.colleges[collegeIndex] = updatedCollege;
        }
        
        // Update current college if it's the same
        if (state.currentCollege && state.currentCollege._id === updatedCollege._id) {
          state.currentCollege = updatedCollege;
        }
      })
      .addCase(updateCollege.rejected, (state, action) => {
        state.loading.update = false;
        state.error = action.payload;
      })
      
      // Verify College
      .addCase(verifyCollege.pending, (state) => {
        state.loading.verify = true;
        state.error = null;
      })
      .addCase(verifyCollege.fulfilled, (state, action) => {
        state.loading.verify = false;
        const verifiedCollege = action.payload.college;
        
        // Update in colleges list
        const collegeIndex = state.colleges.findIndex(c => c._id === verifiedCollege._id);
        if (collegeIndex !== -1) {
          state.colleges[collegeIndex] = verifiedCollege;
        }
        
        // Update current college if it's the same
        if (state.currentCollege && state.currentCollege._id === verifiedCollege._id) {
          state.currentCollege = verifiedCollege;
        }
      })
      .addCase(verifyCollege.rejected, (state, action) => {
        state.loading.verify = false;
        state.error = action.payload;
      })
      
      // Get Nearby Colleges
      .addCase(getNearbyColleges.pending, (state) => {
        state.loading.nearby = true;
        state.error = null;
      })
      .addCase(getNearbyColleges.fulfilled, (state, action) => {
        state.loading.nearby = false;
        state.nearbyColleges = action.payload.colleges;
      })
      .addCase(getNearbyColleges.rejected, (state, action) => {
        state.loading.nearby = false;
        state.error = action.payload;
      })
      
      // Get College by Email Domain
      .addCase(getCollegeByEmailDomain.pending, (state) => {
        state.loading.currentCollege = true;
        state.error = null;
      })
      .addCase(getCollegeByEmailDomain.fulfilled, (state, action) => {
        state.loading.currentCollege = false;
        state.currentCollege = action.payload.college;
      })
      .addCase(getCollegeByEmailDomain.rejected, (state, action) => {
        state.loading.currentCollege = false;
        state.error = action.payload;
      })
      
      // Get College Stats
      .addCase(getCollegeStats.pending, (state) => {
        state.loading.stats = true;
        state.error = null;
      })
      .addCase(getCollegeStats.fulfilled, (state, action) => {
        state.loading.stats = false;
        state.collegeStats = action.payload;
      })
      .addCase(getCollegeStats.rejected, (state, action) => {
        state.loading.stats = false;
        state.error = action.payload;
      })
      
      // Get College Options
      .addCase(getCollegeOptions.pending, (state) => {
        state.loading.options = true;
        state.error = null;
      })
      .addCase(getCollegeOptions.fulfilled, (state, action) => {
        state.loading.options = false;
        state.collegeOptions = action.payload;
      })
      .addCase(getCollegeOptions.rejected, (state, action) => {
        state.loading.options = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setFilters,
  resetFilters,
  clearCurrentCollege,
  clearNearbyColleges,
  clearCollegeStats,
  updateCollegeInList,
  removeCollegeFromList,
} = collegeSlice.actions;

export default collegeSlice.reducer;
