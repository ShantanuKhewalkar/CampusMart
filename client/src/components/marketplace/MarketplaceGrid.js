import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FiSearch,
  FiFilter,
  FiGrid,
  FiList,
  FiMapPin,
  FiHeart,
  FiEye,
  FiClock,
  FiDollarSign,
  FiX,
  FiChevronDown,
  FiStar
} from 'react-icons/fi';
import { getProducts, likeProduct } from '../../store/slices/productSlice';
import LoadingSpinner from '../ui/LoadingSpinner';
import Pagination from '../ui/Pagination';

const MarketplaceGrid = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, pagination, loading } = useSelector(state => state.products);
  const { user } = useSelector(state => state.auth);

  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    condition: searchParams.get('condition') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    college: searchParams.get('college') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
    availability: searchParams.get('availability') || 'available'
  });

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'books', label: '📚 Books & Study Material' },
    { value: 'electronics', label: '📱 Electronics' },
    { value: 'mobile-phones', label: '📱 Mobile Phones' },
    { value: 'laptops', label: '💻 Laptops & Computers' },
    { value: 'clothing', label: '👕 Clothing & Fashion' },
    { value: 'furniture', label: '🪑 Furniture' },
    { value: 'bikes', label: '🚲 Bikes & Bicycles' },
    { value: 'cars', label: '🚗 Cars & Vehicles' },
    { value: 'sports', label: '⚽ Sports & Fitness' },
    { value: 'home-appliances', label: '🏠 Home Appliances' },
    { value: 'beauty', label: '💄 Beauty & Personal Care' },
    { value: 'toys', label: '🎮 Toys & Games' },
    { value: 'music', label: '🎵 Music & Instruments' },
    { value: 'art', label: '🎨 Art & Crafts' },
    { value: 'stationery', label: '✏️ Stationery & Office' },
    { value: 'kitchen', label: '🍽️ Kitchen & Dining' },
    { value: 'tools', label: '🔧 Tools & Hardware' },
    { value: 'accessories', label: '👜 Accessories' },
    { value: 'other', label: '📦 Other' }
  ];

  const conditions = [
    { value: '', label: 'Any Condition' },
    { value: 'new', label: 'Brand New' },
    { value: 'like-new', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'views', label: 'Most Viewed' }
  ];

  useEffect(() => {
    const params = {
      page: 1,
      limit: 20,
      ...filters
    };
    
    // Remove empty filters
    Object.keys(params).forEach(key => {
      if (!params[key]) delete params[key];
    });

    dispatch(getProducts(params));
    
    // Update URL params
    const newSearchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) newSearchParams.set(key, value);
    });
    setSearchParams(newSearchParams);
  }, [dispatch, filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by useEffect when filters change
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      condition: '',
      minPrice: '',
      maxPrice: '',
      college: '',
      sortBy: 'newest',
      availability: 'available'
    });
  };

  const handleLike = async (productId) => {
    if (!user) return;
    try {
      await dispatch(likeProduct(productId)).unwrap();
    } catch (error) {
      console.error('Failed to like product:', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now - posted) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
    
    return posted.toLocaleDateString();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Marketplace
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Buy and sell products in your college community
          </p>
        </div>
        
        <Link
          to="/sell"
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center"
        >
          <FiDollarSign className="h-5 w-5 mr-2" />
          Sell Product
        </Link>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
        {/* Search */}
        <form onSubmit={handleSearch} className="mb-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search products, brands, or keywords..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </form>

        {/* Quick Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>

          <select
            value={filters.condition}
            onChange={(e) => handleFilterChange('condition', e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {conditions.map(condition => (
              <option key={condition.value} value={condition.value}>
                {condition.label}
              </option>
            ))}
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors"
          >
            <FiFilter className="h-4 w-4 mr-1" />
            More Filters
            <FiChevronDown className={`h-4 w-4 ml-1 transform transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Min Price (₹)
                </label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Max Price (₹)
                </label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  placeholder="Any"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  College
                </label>
                <input
                  type="text"
                  value={filters.college}
                  onChange={(e) => handleFilterChange('college', e.target.value)}
                  placeholder="Any college"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={clearFilters}
                className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}

        {/* View Mode Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              <FiGrid className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              <FiList className="h-5 w-5" />
            </button>
          </div>

          {products.length > 0 && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {products.length} products found
            </p>
          )}
        </div>
      </div>

      {/* Products Grid/List */}
      {loading.products ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Loading products..." />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <FiSearch className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No products found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Try adjusting your search criteria or browse different categories.
          </p>
          <button
            onClick={clearFilters}
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8'
            : 'space-y-4 mb-8'
          }>
            {products.map((product) => (
              <ProductCard 
                key={product._id} 
                product={product} 
                viewMode={viewMode}
                onLike={handleLike}
                currentUser={user}
                formatPrice={formatPrice}
                formatTimeAgo={formatTimeAgo}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={(page) => {
                const params = { ...filters, page };
                dispatch(getProducts(params));
              }}
              hasNextPage={pagination.hasNextPage}
              hasPrevPage={pagination.hasPrevPage}
            />
          )}
        </>
      )}
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product, viewMode, onLike, currentUser, formatPrice, formatTimeAgo }) => {
  const isLiked = product.likes?.some(like => like.user === currentUser?._id);
  
  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
        <div className="flex space-x-4">
          {/* Image */}
          <div className="flex-shrink-0">
            <Link to={`/product/${product._id}`}>
              <img
                src={product.images?.[0]?.url || '/placeholder-image.jpg'}
                alt={product.title}
                className="w-24 h-24 object-cover rounded-lg"
              />
            </Link>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Link to={`/product/${product._id}`}>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1">
                    {product.title}
                  </h3>
                </Link>
                
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
                  {formatPrice(product.price)}
                  {product.negotiable && (
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
                      Negotiable
                    </span>
                  )}
                </p>

                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <FiMapPin className="h-4 w-4 mr-1" />
                    {product.location?.collegeName}
                  </div>
                  <div className="flex items-center">
                    <FiClock className="h-4 w-4 mr-1" />
                    {formatTimeAgo(product.createdAt)}
                  </div>
                  <div className="flex items-center">
                    <FiEye className="h-4 w-4 mr-1" />
                    {product.views || 0}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col items-end space-y-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  product.condition === 'new' 
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                    : product.condition === 'like-new'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
                }`}>
                  {product.condition}
                </span>

                {currentUser && (
                  <button
                    onClick={() => onLike(product._id)}
                    className={`p-2 rounded-full transition-colors ${
                      isLiked
                        ? 'text-red-500 hover:text-red-600'
                        : 'text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <FiHeart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Image */}
      <div className="relative aspect-w-16 aspect-h-12">
        <Link to={`/product/${product._id}`}>
          <img
            src={product.images?.[0]?.url || '/placeholder-image.jpg'}
            alt={product.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </Link>
        
        {/* Overlay actions */}
        <div className="absolute top-2 right-2 flex space-x-1">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            product.condition === 'new' 
              ? 'bg-green-100 text-green-800'
              : product.condition === 'like-new'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {product.condition}
          </span>
        </div>

        {currentUser && (
          <button
            onClick={() => onLike(product._id)}
            className={`absolute top-2 left-2 p-2 rounded-full bg-white/80 backdrop-blur-sm transition-colors ${
              isLiked
                ? 'text-red-500 hover:text-red-600'
                : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <FiHeart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg leading-tight line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors mb-2">
            {product.title}
          </h3>
        </Link>

        <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-2">
          {formatPrice(product.price)}
          {product.negotiable && (
            <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
              Negotiable
            </span>
          )}
        </p>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <FiMapPin className="h-4 w-4 mr-1" />
            <span className="truncate">{product.location?.collegeName}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              <FiEye className="h-3 w-3 mr-1" />
              {product.views || 0}
            </div>
            <span>{formatTimeAgo(product.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketplaceGrid;
