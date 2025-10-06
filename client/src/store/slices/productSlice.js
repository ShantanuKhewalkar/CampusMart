import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import productService from '../../services/productService';

// Async thunks
export const getProducts = createAsyncThunk(
  'products/getProducts',
  async (params, { rejectWithValue }) => {
    try {
      const response = await productService.getProducts(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const getProduct = createAsyncThunk(
  'products/getProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await productService.getProduct(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await productService.createProduct(productData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await productService.updateProduct(id, productData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await productService.deleteProduct(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete product');
    }
  }
);

export const toggleLike = createAsyncThunk(
  'products/toggleLike',
  async (id, { rejectWithValue }) => {
    try {
      const response = await productService.toggleLike(id);
      return { id, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle like');
    }
  }
);

export const getMyProducts = createAsyncThunk(
  'products/getMyProducts',
  async (params, { rejectWithValue }) => {
    try {
      const response = await productService.getMyProducts(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch your products');
    }
  }
);

export const getCategories = createAsyncThunk(
  'products/getCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getCategories();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const getUserProducts = createAsyncThunk(
  'products/getUserProducts',
  async ({ userId, params }, { rejectWithValue }) => {
    try {
      const response = await productService.getUserProducts(userId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user products');
    }
  }
);

// Initial state
const initialState = {
  products: [],
  currentProduct: null,
  myProducts: [],
  userProducts: [],
  categories: [],
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  filters: {
    search: '',
    category: 'all',
    condition: '',
    minPrice: '',
    maxPrice: '',
    college: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    availability: 'available',
  },
  loading: false,
  error: null,
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
};

// Product slice
const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    updateProductInList: (state, action) => {
      const { id, updates } = action.payload;
      const productIndex = state.products.findIndex(p => p._id === id);
      if (productIndex !== -1) {
        state.products[productIndex] = { ...state.products[productIndex], ...updates };
      }
      
      const myProductIndex = state.myProducts.findIndex(p => p._id === id);
      if (myProductIndex !== -1) {
        state.myProducts[myProductIndex] = { ...state.myProducts[myProductIndex], ...updates };
      }
    },
    removeProductFromList: (state, action) => {
      const id = action.payload;
      state.products = state.products.filter(p => p._id !== id);
      state.myProducts = state.myProducts.filter(p => p._id !== id);
      state.userProducts = state.userProducts.filter(p => p._id !== id);
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Products
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data.products;
        state.pagination = action.payload.data.pagination;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Product
      .addCase(getProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload.data.product;
      })
      .addCase(getProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.createLoading = false;
        state.myProducts.unshift(action.payload.data.product);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.payload;
      })
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.updateLoading = false;
        const updatedProduct = action.payload.data.product;
        
        // Update in current product
        if (state.currentProduct && state.currentProduct._id === updatedProduct._id) {
          state.currentProduct = updatedProduct;
        }
        
        // Update in products list
        const productIndex = state.products.findIndex(p => p._id === updatedProduct._id);
        if (productIndex !== -1) {
          state.products[productIndex] = updatedProduct;
        }
        
        // Update in my products
        const myProductIndex = state.myProducts.findIndex(p => p._id === updatedProduct._id);
        if (myProductIndex !== -1) {
          state.myProducts[myProductIndex] = updatedProduct;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload;
      })
      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.deleteLoading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.deleteLoading = false;
        const deletedId = action.payload;
        state.products = state.products.filter(p => p._id !== deletedId);
        state.myProducts = state.myProducts.filter(p => p._id !== deletedId);
        state.userProducts = state.userProducts.filter(p => p._id !== deletedId);
        
        if (state.currentProduct && state.currentProduct._id === deletedId) {
          state.currentProduct = null;
        }
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload;
      })
      // Toggle Like
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { id, data } = action.payload;
        const { isLiked, likeCount } = data;
        
        // Update in current product
        if (state.currentProduct && state.currentProduct._id === id) {
          state.currentProduct.isLiked = isLiked;
          state.currentProduct.likeCount = likeCount;
        }
        
        // Update in products list
        const productIndex = state.products.findIndex(p => p._id === id);
        if (productIndex !== -1) {
          state.products[productIndex].isLiked = isLiked;
          state.products[productIndex].likeCount = likeCount;
        }
      })
      // Get My Products
      .addCase(getMyProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.myProducts = action.payload.data.products;
        state.pagination = action.payload.data.pagination;
      })
      .addCase(getMyProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Categories
      .addCase(getCategories.fulfilled, (state, action) => {
        state.categories = action.payload.data.categories;
      })
      // Get User Products
      .addCase(getUserProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.userProducts = action.payload.data.products;
        state.pagination = action.payload.data.pagination;
      })
      .addCase(getUserProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  clearCurrentProduct,
  setFilters,
  resetFilters,
  updateProductInList,
  removeProductFromList,
} = productSlice.actions;

export default productSlice.reducer;
