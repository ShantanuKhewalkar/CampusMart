import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import CollegeList from '../components/college/CollegeList';

const Colleges = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Colleges & Universities
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Discover educational institutions on CampusMart and connect with their student communities.
            </p>
          </div>
          
          <Link
            to="/colleges/register"
            className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition-colors"
          >
            <FiPlus className="h-4 w-4 mr-2" />
            Register College
          </Link>
        </div>

        {/* College List */}
        <CollegeList />
      </div>
    </div>
  );
};

export default Colleges;
