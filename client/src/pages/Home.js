import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  FiShoppingBag, 
  FiMessageCircle, 
  FiUsers, 
  FiStar, 
  FiArrowRight,
  FiSearch,
  FiTrendingUp,
  FiShield,
  FiClock
} from 'react-icons/fi';
import { getProducts } from '../store/slices/productSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Home = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { products, loading } = useSelector(state => state.products);
  
  const [stats] = useState({
    totalProducts: 1250,
    activeUsers: 850,
    totalTransactions: 420,
    averageRating: 4.8
  });

  useEffect(() => {
    // Fetch featured products
    dispatch(getProducts({ limit: 8, sortBy: 'views', sortOrder: 'desc' }));
  }, [dispatch]);

  const features = [
    {
      icon: FiShoppingBag,
      title: 'Buy & Sell Easily',
      description: 'List your items in minutes and discover great deals from fellow students.',
      color: 'text-blue-600'
    },
    {
      icon: FiMessageCircle,
      title: 'Real-time Chat',
      description: 'Connect instantly with buyers and sellers through our built-in messaging system.',
      color: 'text-green-600'
    },
    {
      icon: FiShield,
      title: 'Safe & Secure',
      description: 'Campus-verified users and secure transactions for peace of mind.',
      color: 'text-purple-600'
    },
    {
      icon: FiUsers,
      title: 'Campus Community',
      description: 'Connect with students from your college and nearby campuses.',
      color: 'text-orange-600'
    }
  ];

  const categories = [
    { name: 'Books', icon: '📚', count: 320 },
    { name: 'Electronics', icon: '💻', count: 180 },
    { name: 'Clothing', icon: '👕', count: 250 },
    { name: 'Furniture', icon: '🪑', count: 95 },
    { name: 'Sports', icon: '⚽', count: 140 },
    { name: 'Stationery', icon: '✏️', count: 85 }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in-up">
              Your Campus
              <span className="block text-yellow-300 animate-float">Marketplace</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              Buy, sell, and discover amazing deals with fellow students. 
              From textbooks to tech, find everything you need for college life.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up" style={{animationDelay: '0.4s'}}>
              <Link
                to="/marketplace"
                className="inline-flex items-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-all duration-300 shadow-lg hover-lift hover-glow"
              >
                <FiSearch className="mr-2 h-5 w-5" />
                Browse Products
              </Link>
              
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary-600 transition-all duration-300 hover-scale"
                >
                  Get Started Free
                  <FiArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 stagger-children">
            <div className="text-center hover-scale">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2 animate-pulse-slow">
                {stats.totalProducts.toLocaleString()}+
              </div>
              <div className="text-gray-600 dark:text-gray-400">Products Listed</div>
            </div>
            <div className="text-center hover-scale">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2 animate-pulse-slow">
                {stats.activeUsers.toLocaleString()}+
              </div>
              <div className="text-gray-600 dark:text-gray-400">Active Students</div>
            </div>
            <div className="text-center hover-scale">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2 animate-pulse-slow">
                {stats.totalTransactions.toLocaleString()}+
              </div>
              <div className="text-gray-600 dark:text-gray-400">Successful Deals</div>
            </div>
            <div className="text-center hover-scale">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2 animate-pulse-slow">
                {stats.averageRating}
              </div>
              <div className="text-gray-600 dark:text-gray-400 flex items-center justify-center">
                <FiStar className="h-4 w-4 mr-1 text-yellow-500 animate-heartbeat" />
                Average Rating
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose CampusMart?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Built specifically for students, by students. Experience the easiest way to buy and sell on campus.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 stagger-children">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover-lift group">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`h-6 w-6 ${feature.color} group-hover:animate-bounce`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors duration-300">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Popular Categories
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Find exactly what you're looking for
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 stagger-children">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/marketplace?category=${category.name.toLowerCase()}`}
                className="group bg-gray-50 dark:bg-gray-700 p-6 rounded-xl text-center hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:shadow-lg transition-all duration-300 hover-lift"
              >
                <div className="text-4xl mb-3 group-hover:animate-bounce group-hover:scale-110 transition-transform duration-300">{category.icon}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 mb-1 transition-colors duration-300">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 group-hover:text-primary-500 dark:group-hover:text-primary-300 transition-colors duration-300">
                  {category.count} items
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Trending Products
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Most viewed items this week
              </p>
            </div>
            <Link
              to="/marketplace"
              className="hidden md:inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
            >
              View All
              <FiArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" text="Loading products..." />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
              {products.slice(0, 8).map((product, index) => (
                <Link
                  key={product._id}
                  to={`/product/${product._id}`}
                  className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 hover-lift"
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <div className="aspect-square overflow-hidden relative">
                    <img
                      src={product.images?.[0]?.url || 'https://via.placeholder.com/300x300?text=No+Image'}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
                      {product.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary-600 dark:text-primary-400 group-hover:scale-105 transition-transform duration-300">
                        ₹{product.price.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 capitalize bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full group-hover:bg-primary-100 dark:group-hover:bg-primary-900/20 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-all duration-300">
                        {product.condition}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link
              to="/marketplace"
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              View All Products
              <FiArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Start Trading?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of students who are already buying and selling on CampusMart.
          </p>
          
          {isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/marketplace"
                className="inline-flex items-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                <FiSearch className="mr-2 h-5 w-5" />
                Browse Products
              </Link>
              {user?.role === 'seller' && (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary-600 transition-colors"
                >
                  <FiTrendingUp className="mr-2 h-5 w-5" />
                  Sell Something
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Sign Up Free
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary-600 transition-colors"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
