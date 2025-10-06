import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiMapPin,
  FiMail,
  FiPhone,
  FiGlobe,
  FiCalendar,
  FiUsers,
  FiPackage,
  FiTrendingUp,
  FiExternalLink,
  FiArrowLeft,
  FiShare2,
  FiHeart
} from 'react-icons/fi';
import { getCollege, getCollegeStats } from '../store/slices/collegeSlice';
import { getProducts } from '../store/slices/productSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductCard from '../components/products/ProductCard';

const CollegeDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentCollege, collegeStats, loading } = useSelector(state => state.colleges);
  const { products } = useSelector(state => state.products);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (id) {
      dispatch(getCollege(id));
      dispatch(getCollegeStats(id));
      dispatch(getProducts({ college: id, limit: 8 }));
    }
  }, [dispatch, id]);

  if (loading.currentCollege) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading college details..." />
      </div>
    );
  }

  if (!currentCollege) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            College Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The college you're looking for doesn't exist or has been removed.
          </p>
          <Link
            to="/colleges"
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            Browse All Colleges
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiUsers },
    { id: 'products', label: 'Recent Products', icon: FiPackage },
    { id: 'statistics', label: 'Statistics', icon: FiTrendingUp }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Back Button */}
          <div className="mb-4">
            <Link
              to="/colleges"
              className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <FiArrowLeft className="h-4 w-4 mr-1" />
              Back to Colleges
            </Link>
          </div>

          {/* College Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              {/* Logo */}
              <div className="flex-shrink-0">
                {currentCollege.logo?.url ? (
                  <img
                    src={currentCollege.logo.url}
                    alt={currentCollege.name}
                    className="w-20 h-20 rounded-xl object-cover border-2 border-gray-200 dark:border-gray-600"
                  />
                ) : (
                  <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/20 rounded-xl flex items-center justify-center border-2 border-gray-200 dark:border-gray-600">
                    <span className="text-primary-600 dark:text-primary-400 font-bold text-2xl">
                      {currentCollege.shortName?.charAt(0) || currentCollege.name?.charAt(0)}
                    </span>
                  </div>
                )}
              </div>

              {/* College Info */}
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {currentCollege.name}
                  </h1>
                  {currentCollege.isVerified && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
                      ✓ Verified
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                  <span className="capitalize bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {currentCollege.type}
                  </span>
                  <div className="flex items-center">
                    <FiMapPin className="h-4 w-4 mr-1" />
                    {currentCollege.address?.city}, {currentCollege.address?.state}
                  </div>
                  {currentCollege.establishedYear && (
                    <div className="flex items-center">
                      <FiCalendar className="h-4 w-4 mr-1" />
                      Est. {currentCollege.establishedYear}
                    </div>
                  )}
                </div>

                {currentCollege.description && (
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
                    {currentCollege.description}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
                <FiHeart className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
                <FiShare2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <OverviewTab college={currentCollege} />}
        {activeTab === 'products' && <ProductsTab products={products} college={currentCollege} />}
        {activeTab === 'statistics' && <StatisticsTab stats={collegeStats} loading={loading.stats} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ college }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Info */}
      <div className="lg:col-span-2 space-y-6">
        {/* Contact Information */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Contact Information
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <FiMail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                <a
                  href={`mailto:${college.contact?.email}`}
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                >
                  {college.contact?.email}
                </a>
              </div>
            </div>

            {college.contact?.phone && (
              <div className="flex items-center space-x-3">
                <FiPhone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                  <a
                    href={`tel:${college.contact.phone}`}
                    className="text-gray-900 dark:text-white"
                  >
                    {college.contact.phone}
                  </a>
                </div>
              </div>
            )}

            {college.contact?.website && (
              <div className="flex items-center space-x-3">
                <FiGlobe className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Website</p>
                  <a
                    href={college.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 flex items-center"
                  >
                    {college.contact.website.replace(/^https?:\/\//, '')}
                    <FiExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <FiMapPin className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Address</p>
                <p className="text-gray-900 dark:text-white">
                  {college.fullAddress || `${college.address?.city}, ${college.address?.state} ${college.address?.pincode}`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Email Domains */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Student Email Domains
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Students with these email domains can register for this college:
          </p>
          <div className="flex flex-wrap gap-2">
            {college.emailDomains?.map((domain, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-400"
              >
                {domain}
              </span>
            ))}
          </div>
        </div>

        {/* Partner Colleges */}
        {college.tradingSettings?.partnerColleges?.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Partner Colleges
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Students can trade with these partner institutions:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {college.tradingSettings.partnerColleges.map((partner) => (
                <Link
                  key={partner._id}
                  to={`/colleges/${partner._id}`}
                  className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                      {partner.shortName?.charAt(0) || partner.name?.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                      {partner.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {partner.address?.city}, {partner.address?.state}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Quick Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Stats
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FiUsers className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Students</span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {college.statistics?.totalStudents || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FiPackage className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Products</span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {college.statistics?.totalProducts || 0}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FiTrendingUp className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Transactions</span>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {college.statistics?.totalTransactions || 0}
              </span>
            </div>

            {college.statistics?.joinedAt && (
              <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Joined CampusMart on {new Date(college.statistics.joinedAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Trading Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Trading Settings
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Inter-college Trading</span>
              <span className={`text-sm font-medium ${
                college.tradingSettings?.allowInterCollegeTrade
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {college.tradingSettings?.allowInterCollegeTrade ? 'Enabled' : 'Disabled'}
              </span>
            </div>

            {college.tradingSettings?.maxTradeDistance && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Max Trade Distance</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {college.tradingSettings.maxTradeDistance} km
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Products Tab Component
const ProductsTab = ({ products, college }) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Recent Products from {college.name}
        </h3>
        <Link
          to={`/marketplace?college=${college._id}`}
          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium"
        >
          View All Products →
        </Link>
      </div>

      {products?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FiPackage className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No products yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Students from this college haven't listed any products yet.
          </p>
        </div>
      )}
    </div>
  );
};

// Statistics Tab Component
const StatisticsTab = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" text="Loading statistics..." />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Statistics cards would go here */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats?.statistics?.totalStudents || 0}
            </p>
          </div>
          <FiUsers className="h-8 w-8 text-primary-600 dark:text-primary-400" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats?.statistics?.totalProducts || 0}
            </p>
          </div>
          <FiPackage className="h-8 w-8 text-primary-600 dark:text-primary-400" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats?.statistics?.totalTransactions || 0}
            </p>
          </div>
          <FiTrendingUp className="h-8 w-8 text-primary-600 dark:text-primary-400" />
        </div>
      </div>
    </div>
  );
};

export default CollegeDetails;
