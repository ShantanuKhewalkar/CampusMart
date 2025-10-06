import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, useFieldArray } from 'react-hook-form';
import { 
  FiUpload, 
  FiPlus, 
  FiX, 
  FiMapPin, 
  FiMail, 
  FiPhone, 
  FiGlobe,
  FiBook,
  FiCalendar
} from 'react-icons/fi';
import { registerCollege } from '../../store/slices/collegeSlice';
import { showToast } from '../../store/slices/uiSlice';
import LoadingSpinner from '../ui/LoadingSpinner';

const CollegeRegistration = ({ onSuccess, onCancel }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.colleges);
  
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      emailDomains: ['']
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'emailDomains'
  });

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        dispatch(showToast({
          message: 'Logo must be less than 5MB',
          type: 'error'
        }));
        return;
      }
      
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    console.log('onSubmit called with data:', data);
    alert('Form submitted! Check console for data.');
    
    try {
      console.log('Form data:', data);
      
      // Prepare form data
      const formData = new FormData();
      
      // Basic information
      formData.append('name', data.name);
      formData.append('shortName', data.shortName);
      formData.append('type', data.type);
      formData.append('description', data.description || '');
      formData.append('establishedYear', data.establishedYear || '');
      
      // Address
      formData.append('address', JSON.stringify({
        street: data.street || '',
        city: data.city,
        state: data.state,
        country: data.country || 'India',
        pincode: data.pincode
      }));
      
      // Contact
      formData.append('contact', JSON.stringify({
        email: data.email,
        phone: data.phone,
        website: data.website || ''
      }));
      
      // Email domains (filter empty values)
      const emailDomains = data.emailDomains.filter(domain => domain.trim());
      formData.append('emailDomains', JSON.stringify(emailDomains));
      
      // Logo
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      console.log('Submitting form data...');
      const result = await dispatch(registerCollege(formData)).unwrap();
      console.log('Registration successful:', result);
      
      dispatch(showToast({
        message: 'College registered successfully! Awaiting admin verification.',
        type: 'success'
      }));
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Registration error:', error);
      dispatch(showToast({
        message: error || 'Failed to register college',
        type: 'error'
      }));
    }
  };

  const collegeTypes = [
    { value: 'university', label: 'University' },
    { value: 'college', label: 'College' },
    { value: 'institute', label: 'Institute' },
    { value: 'school', label: 'School' }
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Register Your College/University
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Join CampusMart by registering your educational institution. After verification, 
          your students will be able to trade on our platform.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Debug: Show form errors */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h4 className="text-red-800 font-medium mb-2">Form Validation Errors:</h4>
            <ul className="text-red-700 text-sm space-y-1">
              {Object.entries(errors).map(([field, error]) => (
                <li key={field}>
                  <strong>{field}:</strong> {error?.message || 'Invalid'}
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* Basic Information */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Basic Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                College/University Name *
              </label>
              <input
                {...register('name', {
                  required: 'College name is required',
                  minLength: { value: 3, message: 'Name must be at least 3 characters' }
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter full college name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Short Name/Abbreviation *
              </label>
              <input
                {...register('shortName', {
                  required: 'Short name is required',
                  minLength: { value: 2, message: 'Short name must be at least 2 characters' }
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., MIT, IIT, DU"
              />
              {errors.shortName && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.shortName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Institution Type *
              </label>
              <select
                {...register('type', { required: 'Type is required' })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Select type</option>
                {collegeTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.type.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Established Year
              </label>
              <div className="relative">
                <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('establishedYear', {
                    min: { value: 1800, message: 'Year must be after 1800' },
                    max: { value: new Date().getFullYear(), message: 'Year cannot be in future' }
                  })}
                  type="number"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., 1950"
                />
              </div>
              {errors.establishedYear && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.establishedYear.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Brief description of your institution"
            />
          </div>
        </div>

        {/* Address Information */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Address Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Street Address
              </label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  {...register('street')}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter street address"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                City *
              </label>
              <input
                {...register('city', { required: 'City is required' })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter city"
              />
              {errors.city && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                State *
              </label>
              <input
                {...register('state', { required: 'State is required' })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter state"
              />
              {errors.state && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Pincode *
              </label>
              <input
                {...register('pincode', {
                  required: 'Pincode is required',
                  pattern: { value: /^\d{6}$/, message: 'Enter valid 6-digit pincode' }
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter pincode"
              />
              {errors.pincode && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.pincode.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Country
              </label>
              <input
                {...register('country')}
                defaultValue="India"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Contact Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Official Email *
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter valid email' }
                  })}
                  type="email"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="admin@college.edu"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Phone Number *
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('phone', { required: 'Phone is required' })}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="+91-XXX-XXX-XXXX"
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Website
              </label>
              <div className="relative">
                <FiGlobe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('website')}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="https://college.edu"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Email Domains */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Student Email Domains *
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Add the email domains that your students use. Students will only be able to register with these domains.
          </p>
          
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center space-x-2 mb-2">
              <div className="flex-1">
                <input
                  {...register(`emailDomains.${index}`, {
                    required: 'Email domain is required',
                    pattern: {
                      value: /^@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                      message: 'Enter valid domain (e.g., @college.edu)'
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="@college.edu"
                />
                {errors.emailDomains?.[index] && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.emailDomains[index].message}
                  </p>
                )}
              </div>
              
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          
          <button
            type="button"
            onClick={() => append('')}
            className="mt-2 inline-flex items-center px-3 py-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-md transition-colors"
          >
            <FiPlus className="h-4 w-4 mr-1" />
            Add Another Domain
          </button>
        </div>

        {/* Logo Upload */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            College Logo (Optional)
          </h3>
          
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-600 flex items-center justify-center">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                ) : (
                  <FiBook className="w-8 h-8 text-gray-400" />
                )}
              </div>
            </div>
            
            <div className="flex-1">
              <label className="cursor-pointer bg-white dark:bg-gray-600 py-2 px-4 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                <FiUpload className="inline w-4 h-4 mr-2" />
                Upload Logo
                <input
                  type="file"
                  className="sr-only"
                  accept="image/*"
                  onChange={handleLogoChange}
                />
              </label>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                PNG, JPG up to 5MB. Recommended: 200x200px
              </p>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-600">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
            >
              Cancel
            </button>
          )}
          
          <button
            type="submit"
            disabled={loading.register || isSubmitting}
            onClick={() => console.log('Register button clicked!')}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {(loading.register || isSubmitting) ? (
              <>
                <LoadingSpinner size="sm" color="white" className="mr-2" />
                Registering...
              </>
            ) : (
              'Register College'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CollegeRegistration;
