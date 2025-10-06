import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiUser, FiClock } from 'react-icons/fi';

const ProductCard = ({ product }) => {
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

  return (
    <Link
      to={`/product/${product._id}`}
      className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* Product Image */}
      <div className="aspect-w-16 aspect-h-12 bg-gray-200 dark:bg-gray-700">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0].url}
            alt={product.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-48 flex items-center justify-center bg-gray-100 dark:bg-gray-700">
            <span className="text-gray-400 text-sm">No Image</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Title and Price */}
        <div className="mb-2">
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg leading-tight line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {product.title}
          </h3>
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
            {formatPrice(product.price)}
          </p>
        </div>

        {/* Description */}
        {product.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        {/* Category */}
        <div className="mb-3">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
            {product.category}
          </span>
        </div>

        {/* Seller Info */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
          <div className="flex items-center">
            <FiUser className="h-4 w-4 mr-1" />
            <span>{product.seller?.name || 'Anonymous'}</span>
          </div>
          
          {product.seller?.collegeName && (
            <div className="flex items-center">
              <FiMapPin className="h-4 w-4 mr-1" />
              <span className="truncate max-w-24">{product.seller.collegeName}</span>
            </div>
          )}
        </div>

        {/* Date */}
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
          <FiClock className="h-3 w-3 mr-1" />
          <span>Listed {formatDate(product.createdAt)}</span>
        </div>

        {/* Condition Badge */}
        {product.condition && (
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              product.condition === 'new' 
                ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'
                : product.condition === 'like-new'
                ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
                : product.condition === 'good'
                ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
            }`}>
              {product.condition.charAt(0).toUpperCase() + product.condition.slice(1)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
