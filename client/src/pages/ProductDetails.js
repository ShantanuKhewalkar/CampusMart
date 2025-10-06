import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  FiHeart, 
  FiMessageCircle, 
  FiMapPin, 
  FiClock, 
  FiEye, 
  FiUser,
  FiPhone,
  FiMail,
  FiShare2,
  FiFlag,
  FiChevronLeft,
  FiChevronRight,
  FiX
} from 'react-icons/fi';
import { getProduct, toggleLike, clearCurrentProduct } from '../store/slices/productSlice';
import { createChat } from '../store/slices/chatSlice';
import { showToast, openImageViewer } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { currentProduct: product, loading } = useSelector(state => state.products);
  const { isAuthenticated, user } = useSelector(state => state.auth);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showContactInfo, setShowContactInfo] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getProduct(id));
    }
    
    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, id]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Please login to like products',
        type: 'warning'
      }));
      return;
    }

    try {
      await dispatch(toggleLike(product._id)).unwrap();
    } catch (error) {
      dispatch(showToast({
        message: error || 'Failed to update like',
        type: 'error'
      }));
    }
  };

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Please login to start a chat',
        type: 'warning'
      }));
      return;
    }

    if (user._id === product.seller._id) {
      dispatch(showToast({
        message: 'You cannot chat with yourself',
        type: 'warning'
      }));
      return;
    }

    try {
      const chatData = {
        productId: product._id,
        sellerId: product.seller._id
      };
      
      const result = await dispatch(createChat(chatData)).unwrap();
      navigate(`/chat/${result.data.chat._id}`);
      
      dispatch(showToast({
        message: 'Chat started successfully',
        type: 'success'
      }));
    } catch (error) {
      dispatch(showToast({
        message: error || 'Failed to start chat',
        type: 'error'
      }));
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Check out this ${product.title} on CampusMart`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      dispatch(showToast({
        message: 'Link copied to clipboard',
        type: 'success'
      }));
    }
  };

  const handleReport = () => {
    dispatch(showToast({
      message: 'Report functionality will be implemented',
      type: 'info'
    }));
  };

  const nextImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === product.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? product.images.length - 1 : prev - 1
      );
    }
  };

  const openImageModal = (index) => {
    dispatch(openImageViewer({
      images: product.images.map(img => img.url),
      currentIndex: index
    }));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  const getConditionColor = (condition) => {
    const colors = {
      'new': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'like-new': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'good': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'fair': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'poor': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    return colors[condition] || colors.good;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Product Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Link
            to="/marketplace"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400">
            Home
          </Link>
          <span>/</span>
          <Link to="/marketplace" className="hover:text-primary-600 dark:hover:text-primary-400">
            Marketplace
          </Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white capitalize">
            {product.category}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="aspect-square">
                {product.images && product.images.length > 0 ? (
                  <>
                    <img
                      src={product.images[currentImageIndex]?.url}
                      alt={product.title}
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => openImageModal(currentImageIndex)}
                    />
                    
                    {product.images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-opacity"
                        >
                          <FiChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-opacity"
                        >
                          <FiChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                    <div className="text-center text-gray-500 dark:text-gray-400">
                      <div className="text-4xl mb-2">📷</div>
                      <p>No image available</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentImageIndex
                        ? 'border-primary-500'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {product.title}
                </h1>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleLike}
                    className={`p-2 rounded-full transition-colors ${
                      product.isLiked 
                        ? 'text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30' 
                        : 'text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <FiHeart className={`h-6 w-6 ${product.isLiked ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <FiShare2 className="h-6 w-6" />
                  </button>
                  <button
                    onClick={handleReport}
                    className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <FiFlag className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getConditionColor(product.condition)}`}>
                  {product.condition}
                </span>
              </div>

              <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400 mb-6">
                <div className="flex items-center">
                  <FiEye className="h-4 w-4 mr-1" />
                  {product.views} views
                </div>
                <div className="flex items-center">
                  <FiHeart className="h-4 w-4 mr-1" />
                  {product.likeCount || 0} likes
                </div>
                <div className="flex items-center">
                  <FiClock className="h-4 w-4 mr-1" />
                  {formatTimeAgo(product.createdAt)}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Description
              </h3>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {product.description}
              </p>
            </div>

            {/* Product Details */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Product Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Category:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white capitalize">
                    {product.category}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Condition:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white capitalize">
                    {product.condition}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Location:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">
                    {product.location?.college}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Availability:</span>
                  <span className={`ml-2 font-medium capitalize ${
                    product.availability === 'available' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {product.availability}
                  </span>
                </div>
              </div>
            </div>

            {/* Seller Info */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Seller Information
              </h3>
              <div className="flex items-center space-x-4 mb-4">
                <img
                  src={product.seller?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.seller?.name || 'User')}&background=3b82f6&color=fff`}
                  alt={product.seller?.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {product.seller?.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {product.seller?.college}
                  </p>
                </div>
              </div>

              {showContactInfo && product.seller?.phone && (
                <div className="space-y-2 mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                  <div className="flex items-center text-sm">
                    <FiPhone className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">
                      {product.seller.phone}
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <FiMail className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">
                      {product.seller.email}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                {user?._id !== product.seller?._id && (
                  <>
                    <button
                      onClick={handleStartChat}
                      className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors flex items-center justify-center"
                    >
                      <FiMessageCircle className="h-4 w-4 mr-2" />
                      Start Chat
                    </button>
                    <button
                      onClick={() => setShowContactInfo(!showContactInfo)}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center"
                    >
                      <FiUser className="h-4 w-4 mr-2" />
                      {showContactInfo ? 'Hide' : 'Show'} Contact
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Similar Products */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Similar Products
          </h2>
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Similar products will be displayed here
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
