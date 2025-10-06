import React from 'react';
import { useNavigate } from 'react-router-dom';
import CollegeRegistration from '../components/college/CollegeRegistration';

const CollegeRegistrationPage = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/colleges', { 
      state: { 
        message: 'College registered successfully! Awaiting admin verification.' 
      }
    });
  };

  const handleCancel = () => {
    navigate('/colleges');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <CollegeRegistration 
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default CollegeRegistrationPage;
