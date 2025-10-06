import api, { endpoints, createFormData } from './api';

const productService = {
  // Get all products with filters
  getProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.products.list}?${queryString}` : endpoints.products.list;
    const response = await api.get(url);
    return response;
  },

  // Get single product
  getProduct: async (id) => {
    const response = await api.get(endpoints.products.get(id));
    return response;
  },

  // Create product with camera-captured image
  createProductWithImage: async (productData) => {
    const response = await api.post(endpoints.products.createWithImage, productData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response;
  },

  // Update product
  updateProduct: async (id, productData) => {
    const formData = createFormData(productData);
    const response = await api.put(endpoints.products.update(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Delete product
  deleteProduct: async (id) => {
    const response = await api.delete(endpoints.products.delete(id));
    return response;
  },

  // Toggle like on product
  toggleLike: async (id) => {
    const response = await api.post(endpoints.products.like(id));
    return response;
  },

  // Get user's products
  getMyProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.products.myProducts}?${queryString}` : endpoints.products.myProducts;
    const response = await api.get(url);
    return response;
  },

  // Get product categories
  getCategories: async () => {
    const response = await api.get(endpoints.products.categories);
    return response;
  },

  // Get specific user's products
  getUserProducts: async (userId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.products.userProducts(userId)}?${queryString}` : endpoints.products.userProducts(userId);
    const response = await api.get(url);
    return response;
  },

  // Search products
  searchProducts: async (searchTerm, filters = {}) => {
    const params = {
      search: searchTerm,
      ...filters,
    };
    return productService.getProducts(params);
  },

  // Get products by category
  getProductsByCategory: async (category, params = {}) => {
    const searchParams = {
      category,
      ...params,
    };
    return productService.getProducts(searchParams);
  },

  // Get featured products
  getFeaturedProducts: async (limit = 8) => {
    const params = {
      limit,
      sortBy: 'views',
      sortOrder: 'desc',
    };
    return productService.getProducts(params);
  },

  // Get recent products
  getRecentProducts: async (limit = 12) => {
    const params = {
      limit,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };
    return productService.getProducts(params);
  },
};

export default productService;
