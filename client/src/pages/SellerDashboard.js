import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiHeart,
  FiDollarSign,
  FiPackage,
  FiTrendingUp,
  FiClock,
  FiFilter,
  FiSearch
} from 'react-icons/fi';
import { getMyProducts, deleteProduct, updateProduct } from '../store/slices/productSlice';
import { showToast } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const SellerDashboard = () => {
  const dispatch = useDispatch();
  const { userProducts, loading } = useSelector(state => state.products);
  const { user } = useSelector(state => state.auth);
  
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(getMyProducts());
  }, [dispatch]);

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await dispatch(deleteProduct(productId)).unwrap();
        dispatch(showToast({
          message: 'Product deleted successfully',
          type: 'success'
        }));
      } catch (error) {
        dispatch(showToast({
          message: error || 'Failed to delete product',
          type: 'error'
        }));
      }
    }
  };

  const handleStatusChange = async (productId, status) => {
    try {
      await dispatch(updateProduct({ id: productId, productData: { availability: status } })).unwrap();
      dispatch(showToast({
        message: `Product marked as ${status}`,
        type: 'success'
      }));
    } catch (error) {
      dispatch(showToast({
        message: error || 'Failed to update product status',
        type: 'error'
      }));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredProducts = userProducts?.filter(product => {
    const matchesFilter = filter === 'all' || product.availability === filter;
    const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  }) || [];

  const stats = {
    total: userProducts?.length || 0,
    available: userProducts?.filter(p => p.availability === 'available').length || 0,
    sold: userProducts?.filter(p => p.availability === 'sold').length || 0,
    totalViews: userProducts?.reduce((sum, p) => sum + (p.views || 0), 0) || 0,
    totalLikes: userProducts?.reduce((sum, p) => sum + (p.likes?.length || 0), 0) || 0
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Seller Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage your products and track performance
            </p>
          </div>
          
          <Link
            to="/sell"
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center"
          >
            <FiPlus className="h-5 w-5 mr-2" />
            Add Product
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <FiPackage className="h-8 w-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Available</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.available}</p>
              </div>
              <FiDollarSign className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Sold</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.sold}</p>
              </div>
              <FiTrendingUp className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Views</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.totalViews}</p>
              </div>
              <FiEye className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.totalLikes}</p>
              </div>
              <FiHeart className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search your products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter */}
            <div className="flex items-center space-x-2">
              <FiFilter className="h-5 w-5 text-gray-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Products</option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="reserved">Reserved</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products List */}
        {loading.userProducts ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" text="Loading your products..." />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <FiPackage className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {userProducts?.length === 0 ? 'No products yet' : 'No products match your search'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {userProducts?.length === 0 
                ? 'Start selling by adding your first product'
                : 'Try adjusting your search or filter criteria'
              }
            </p>
            {userProducts?.length === 0 && (
              <Link
                to="/sell"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <FiPlus className="h-4 w-4 mr-2" />
                Add Your First Product
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start space-x-4">
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    <img
                      src={product.images?.[0]?.url || '/placeholder-image.jpg'}
                      alt={product.title}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <Link
                          to={`/product/${product._id}`}
                          className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                        >
                          {product.title}
                        </Link>
                        
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-semibold text-primary-600 dark:text-primary-400">
                            {formatPrice(product.price)}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.availability === 'available'
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                              : product.availability === 'sold'
                              ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                              : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400'
                          }`}>
                            {product.availability.charAt(0).toUpperCase() + product.availability.slice(1)}
                          </span>
                          <span className="capitalize">{product.condition}</span>
                        </div>

                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center">
                            <FiEye className="h-4 w-4 mr-1" />
                            {product.views || 0} views
                          </div>
                          <div className="flex items-center">
                            <FiHeart className="h-4 w-4 mr-1" />
                            {product.likes?.length || 0} likes
                          </div>
                          <div className="flex items-center">
                            <FiClock className="h-4 w-4 mr-1" />
                            {formatDate(product.createdAt)}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/product/${product._id}`}
                          className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          title="View Product"
                        >
                          <FiEye className="h-5 w-5" />
                        </Link>
                        
                        <Link
                          to={`/product/${product._id}/edit`}
                          className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          title="Edit Product"
                        >
                          <FiEdit className="h-5 w-5" />
                        </Link>

                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                          title="Delete Product"
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>

                        {/* Status Actions */}
                        {product.availability === 'available' && (
                          <div className="flex space-x-1 ml-2">
                            <button
                              onClick={() => handleStatusChange(product._id, 'sold')}
                              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              Mark Sold
                            </button>
                            <button
                              onClick={() => handleStatusChange(product._id, 'reserved')}
                              className="px-3 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
                            >
                              Reserve
                            </button>
                          </div>
                        )}

                        {product.availability !== 'available' && (
                          <button
                            onClick={() => handleStatusChange(product._id, 'available')}
                            className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors ml-2"
                          >
                            Mark Available
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;
