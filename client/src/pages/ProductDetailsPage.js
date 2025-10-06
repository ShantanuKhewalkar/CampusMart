import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiArrowLeft,
  FiHeart,
  FiShare2,
  FiMapPin,
  FiClock,
  FiEye,
  FiPhone,
  FiMessageCircle,
  FiMail,
  FiTruck,
  FiPackage,
  FiUsers,
  FiCalendar,
  FiTag,
  FiShield,
  FiStar,
  FiFlag,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import { getProduct, toggleLike } from '../store/slices/productSlice';
import { showToast } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { currentProduct, loading } = useSelector(state => state.products);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getProduct(id));
    }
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
      await dispatch(toggleLike(id)).unwrap();
    } catch (error) {
      dispatch(showToast({
        message: error || 'Failed to update like',
        type: 'error'
      }));
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentProduct.title,
          text: `Check out this ${currentProduct.category} for ₹${currentProduct.price}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      dispatch(showToast({
        message: 'Link copied to clipboard!',
        type: 'success'
      }));
    }
  };

  const handleContact = (method) => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Please login to contact seller',
        type: 'warning'
      }));
      return;
    }

    switch (method) {
      case 'phone':
        if (currentProduct.seller?.phone) {
          window.open(`tel:${currentProduct.seller.phone}`);
        }
        break;
      case 'chat':
        navigate(`/chat?user=${currentProduct.seller._id}`);
        break;
      case 'email':
        if (currentProduct.seller?.email) {
          window.open(`mailto:${currentProduct.seller.email}?subject=Interested in ${currentProduct.title}`);
        }
        break;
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

  const nextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === currentProduct.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? currentProduct.images.length - 1 : prev - 1
    );
  };

  if (loading.currentProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading product..." />
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Product Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Link
            to="/marketplace"
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?._id === currentProduct.seller?._id;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
        >
          <FiArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              <img
                src={currentProduct.images?.[currentImageIndex]?.url || '/placeholder-image.jpg'}
                alt={currentProduct.title}
                className="w-full h-full object-cover"
              />
              
              {/* Navigation Arrows */}
              {currentProduct.images?.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <FiChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <FiChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Image Counter */}
              {currentProduct.images?.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {currentProduct.images.length}
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {currentProduct.images?.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {currentProduct.images.map((image, index) => (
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
                      alt={`${currentProduct.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {currentProduct.title}
                </h1>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleLike}
                    className={`p-2 rounded-full transition-colors ${
                      currentProduct.isLiked
                        ? 'text-red-500 hover:text-red-600'
                        : 'text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <FiHeart className={`h-6 w-6 ${currentProduct.isLiked ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full transition-colors"
                  >
                    <FiShare2 className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-3 mb-4">
                <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                  {formatPrice(currentProduct.price)}
                </span>
                {currentProduct.originalPrice && currentProduct.originalPrice > currentProduct.price && (
                  <span className="text-xl text-gray-500 dark:text-gray-400 line-through">
                    {formatPrice(currentProduct.originalPrice)}
                  </span>
                )}
                {currentProduct.negotiable && (
                  <span className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 px-2 py-1 rounded-full text-sm font-medium">
                    Negotiable
                  </span>
                )}
              </div>

              {/* Quick Info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center">
                  <FiMapPin className="h-4 w-4 mr-1" />
                  {currentProduct.location?.collegeName}
                </div>
                <div className="flex items-center">
                  <FiClock className="h-4 w-4 mr-1" />
                  {formatTimeAgo(currentProduct.createdAt)}
                </div>
                <div className="flex items-center">
                  <FiEye className="h-4 w-4 mr-1" />
                  {currentProduct.views || 0} views
                </div>
                {currentProduct.likeCount > 0 && (
                  <div className="flex items-center">
                    <FiHeart className="h-4 w-4 mr-1" />
                    {currentProduct.likeCount} likes
                  </div>
                )}
              </div>
            </div>

            {/* Condition Badge */}
            <div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                currentProduct.condition === 'new' 
                  ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                  : currentProduct.condition === 'like-new'
                  ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                  : currentProduct.condition === 'good'
                  ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
              }`}>
                {currentProduct.condition?.charAt(0).toUpperCase() + currentProduct.condition?.slice(1)} Condition
              </span>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
              <p className={`text-gray-600 dark:text-gray-400 ${!showFullDescription ? 'line-clamp-3' : ''}`}>
                {currentProduct.description}
              </p>
              {currentProduct.description?.length > 150 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm mt-2"
                >
                  {showFullDescription ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>

            {/* Product Details */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Product Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Category:</span>
                  <span className="ml-2 text-gray-900 dark:text-white capitalize">{currentProduct.category}</span>
                </div>
                {currentProduct.brand && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Brand:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{currentProduct.brand}</span>
                  </div>
                )}
                {currentProduct.model && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Model:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{currentProduct.model}</span>
                  </div>
                )}
                {currentProduct.yearOfPurchase && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Year:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{currentProduct.yearOfPurchase}</span>
                  </div>
                )}
              </div>

              {/* Warranty Info */}
              {currentProduct.warranty?.hasWarranty && (
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center text-green-800 dark:text-green-400 mb-1">
                    <FiShield className="h-4 w-4 mr-2" />
                    <span className="font-medium">Warranty Available</span>
                  </div>
                  {currentProduct.warranty.warrantyPeriod && (
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Period: {currentProduct.warranty.warrantyPeriod}
                    </p>
                  )}
                  {currentProduct.warranty.warrantyDetails && (
                    <p className="text-sm text-green-700 dark:text-green-300">
                      {currentProduct.warranty.warrantyDetails}
                    </p>
                  )}
                </div>
              )}

              {/* Tags */}
              {currentProduct.tags?.length > 0 && (
                <div className="mt-4">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Tags:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {currentProduct.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      >
                        <FiTag className="h-3 w-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Contact Seller */}
            {!isOwner && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Contact Seller</h3>
                <div className="flex flex-wrap gap-3">
                  {currentProduct.contactPreferences?.phone && (
                    <button
                      onClick={() => handleContact('phone')}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <FiPhone className="h-4 w-4 mr-2" />
                      Call
                    </button>
                  )}
                  {currentProduct.contactPreferences?.chat && (
                    <button
                      onClick={() => handleContact('chat')}
                      className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      <FiMessageCircle className="h-4 w-4 mr-2" />
                      Chat
                    </button>
                  )}
                  {currentProduct.contactPreferences?.email && (
                    <button
                      onClick={() => handleContact('email')}
                      className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <FiMail className="h-4 w-4 mr-2" />
                      Email
                    </button>
                  )}
                </div>

                {/* Delivery Options */}
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Delivery Options:</h4>
                  <div className="flex flex-wrap gap-2">
                    {currentProduct.deliveryOptions?.pickup && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400">
                        <FiPackage className="h-3 w-3 mr-1" />
                        Pickup
                      </span>
                    )}
                    {currentProduct.deliveryOptions?.meetup && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400">
                        <FiUsers className="h-3 w-3 mr-1" />
                        Meetup
                      </span>
                    )}
                    {currentProduct.deliveryOptions?.delivery && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
                        <FiTruck className="h-3 w-3 mr-1" />
                        Delivery
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Owner Actions */}
            {isOwner && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Manage Product</h3>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/product/${currentProduct._id}/edit`}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Edit Product
                  </Link>
                  <button className="flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                    Mark as Sold
                  </button>
                  <button className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                    Delete Product
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seller Info */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Seller Information</h3>
          <div className="flex items-start space-x-4">
            <img
              src={currentProduct.seller?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProduct.seller?.name || 'User')}&background=3b82f6&color=fff`}
              alt={currentProduct.seller?.name}
              className="w-16 h-16 rounded-full"
            />
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 dark:text-white">
                {currentProduct.seller?.name}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {currentProduct.seller?.collegeName}
              </p>
              {currentProduct.seller?.department && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {currentProduct.seller.department}
                  {currentProduct.seller?.year && ` • Year ${currentProduct.seller.year}`}
                </p>
              )}
              
              {/* Location Details */}
              {(currentProduct.location?.hostel || currentProduct.location?.meetingPoint) && (
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center">
                    <FiMapPin className="h-4 w-4 mr-1" />
                    <span>
                      {[
                        currentProduct.location?.hostel,
                        currentProduct.location?.block,
                        currentProduct.location?.room
                      ].filter(Boolean).join(', ')}
                    </span>
                  </div>
                  {currentProduct.location?.meetingPoint && (
                    <p className="mt-1">
                      <strong>Meeting Point:</strong> {currentProduct.location.meetingPoint}
                    </p>
                  )}
                </div>
              )}
            </div>
            
            {!isOwner && (
              <div className="flex items-center space-x-2">
                <Link
                  to={`/user/${currentProduct.seller?._id}`}
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm"
                >
                  View Profile
                </Link>
                <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                  <FiFlag className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
