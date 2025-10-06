import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  FiSearch, 
  FiMapPin, 
  FiUsers, 
  FiPackage, 
  FiCalendar,
  FiGlobe,
  FiMail,
  FiPhone,
  FiFilter,
  FiX
} from 'react-icons/fi';
import { getColleges, setFilters, resetFilters } from '../../store/slices/collegeSlice';
import LoadingSpinner from '../ui/LoadingSpinner';
import Pagination from '../ui/Pagination';

const CollegeList = () => {
  const dispatch = useDispatch();
  const { 
    colleges, 
    pagination, 
    filters, 
    loading 
  } = useSelector(state => state.colleges);

  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');

  useEffect(() => {
    dispatch(getColleges({ page: 1, ...filters }));
  }, [dispatch, filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchTerm, page: 1 }));
  };

  const handleFilterChange = (key, value) => {
    dispatch(setFilters({ [key]: value, page: 1 }));
  };

  const handlePageChange = (page) => {
    dispatch(getColleges({ page, ...filters }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    dispatch(resetFilters());
  };

  const collegeTypes = [
    { value: '', label: 'All Types' },
    { value: 'university', label: 'University' },
    { value: 'college', label: 'College' },
    { value: 'institute', label: 'Institute' },
    { value: 'school', label: 'School' }
  ];

  const verificationOptions = [
    { value: 'true', label: 'Verified Only' },
    { value: 'false', label: 'Unverified' },
    { value: '', label: 'All' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Colleges & Universities
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover educational institutions on CampusMart and connect with their student communities.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search colleges by name or location..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors"
          >
            <FiFilter className="h-4 w-4 mr-2" />
            Filters
          </button>

          {(filters.search || filters.city || filters.state || filters.type || filters.verified !== 'true') && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
            >
              <FiX className="h-4 w-4 mr-1" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={filters.city || ''}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  placeholder="Enter city"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={filters.state || ''}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                  placeholder="Enter state"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <select
                  value={filters.type || ''}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {collegeTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={filters.verified || 'true'}
                  onChange={(e) => handleFilterChange('verified', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {verificationOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading.colleges ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Loading colleges..." />
        </div>
      ) : colleges.length === 0 ? (
        <div className="text-center py-12">
          <FiMapPin className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No colleges found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Try adjusting your search criteria or filters.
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
          {/* Results Count */}
          <div className="mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {colleges.length} of {pagination.totalColleges} colleges
            </p>
          </div>

          {/* College Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {colleges.map((college) => (
              <CollegeCard key={college._id} college={college} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              hasNextPage={pagination.hasNextPage}
              hasPrevPage={pagination.hasPrevPage}
            />
          )}
        </>
      )}
    </div>
  );
};

// College Card Component
const CollegeCard = ({ college }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
      {/* College Header */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {college.logo?.url ? (
              <img
                src={college.logo.url}
                alt={college.name}
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                <span className="text-primary-600 dark:text-primary-400 font-semibold text-lg">
                  {college.shortName?.charAt(0) || college.name?.charAt(0)}
                </span>
              </div>
            )}
            
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg leading-tight">
                {college.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                {college.type}
              </p>
            </div>
          </div>
          
          {college.isVerified && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
              Verified
            </span>
          )}
        </div>

        {/* Location */}
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-3">
          <FiMapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span>{college.address?.city}, {college.address?.state}</span>
        </div>

        {/* Description */}
        {college.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
            {college.description}
          </p>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center text-primary-600 dark:text-primary-400 mb-1">
              <FiUsers className="h-4 w-4 mr-1" />
              <span className="font-semibold">{college.statistics?.totalStudents || 0}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center text-primary-600 dark:text-primary-400 mb-1">
              <FiPackage className="h-4 w-4 mr-1" />
              <span className="font-semibold">{college.statistics?.totalProducts || 0}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Products</p>
          </div>
        </div>

        {/* Established Year */}
        {college.establishedYear && (
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-4">
            <FiCalendar className="h-4 w-4 mr-1" />
            <span>Established {college.establishedYear}</span>
          </div>
        )}

        {/* Contact Info */}
        <div className="space-y-2 mb-4">
          {college.contact?.website && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <FiGlobe className="h-4 w-4 mr-2 flex-shrink-0" />
              <a
                href={college.contact.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 truncate"
              >
                {college.contact.website.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <FiMail className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{college.contact?.email}</span>
          </div>
          
          {college.contact?.phone && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <FiPhone className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>{college.contact.phone}</span>
            </div>
          )}
        </div>

        {/* View Details Button */}
        <Link
          to={`/colleges/${college._id}`}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-md text-sm font-medium text-center transition-colors block"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default CollegeList;
