import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  FiUpload,
  FiX,
  FiPlus,
  FiMapPin,
  FiDollarSign,
  FiTag,
  FiInfo,
  FiCamera,
  FiCheck,
  FiAlertCircle
} from 'react-icons/fi';
import { createProduct } from '../../store/slices/productSlice';
import { showToast } from '../../store/slices/uiSlice';
import LoadingSpinner from './LoadingSpinner';
import CameraCapture from './CameraCapture';
import productService from '../../services/productService';

const ProductListingForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const { loading } = useSelector(state => state.products);
  
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [cameraMode, setCameraMode] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      tags: [''],
      contactPreferences: {
        phone: true,
        chat: true,
        email: false
      },
      deliveryOptions: {
        pickup: true,
        delivery: false,
        meetup: true
      },
      negotiable: true
    }
  });

  const { fields: tagFields, append: appendTag, remove: removeTag } = useFieldArray({
    control,
    name: 'tags'
  });

  const watchCategory = watch('category');
  const watchCondition = watch('condition');

  // Product categories with icons
  const categories = [
    { value: 'books', label: 'Books & Study Material', icon: '📚' },
    { value: 'electronics', label: 'Electronics', icon: '📱' },
    { value: 'mobile-phones', label: 'Mobile Phones', icon: '📱' },
    { value: 'laptops', label: 'Laptops & Computers', icon: '💻' },
    { value: 'clothing', label: 'Clothing & Fashion', icon: '👕' },
    { value: 'furniture', label: 'Furniture', icon: '🪑' },
    { value: 'bikes', label: 'Bikes & Bicycles', icon: '🚲' },
    { value: 'cars', label: 'Cars & Vehicles', icon: '🚗' },
    { value: 'sports', label: 'Sports & Fitness', icon: '⚽' },
    { value: 'home-appliances', label: 'Home Appliances', icon: '🏠' },
    { value: 'beauty', label: 'Beauty & Personal Care', icon: '💄' },
    { value: 'toys', label: 'Toys & Games', icon: '🎮' },
    { value: 'music', label: 'Music & Instruments', icon: '🎵' },
    { value: 'art', label: 'Art & Crafts', icon: '🎨' },
    { value: 'stationery', label: 'Stationery & Office', icon: '✏️' },
    { value: 'kitchen', label: 'Kitchen & Dining', icon: '🍽️' },
    { value: 'tools', label: 'Tools & Hardware', icon: '🔧' },
    { value: 'accessories', label: 'Accessories', icon: '👜' },
    { value: 'other', label: 'Other', icon: '📦' }
  ];

  const conditions = [
    { value: 'new', label: 'Brand New', description: 'Never used, with original packaging' },
    { value: 'like-new', label: 'Like New', description: 'Barely used, excellent condition' },
    { value: 'good', label: 'Good', description: 'Used but well maintained' },
    { value: 'fair', label: 'Fair', description: 'Shows signs of wear but functional' },
    { value: 'poor', label: 'Poor', description: 'Heavy wear, may need repairs' }
  ];

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > 10) {
      dispatch(showToast({
        message: 'Maximum 10 images allowed',
        type: 'error'
      }));
      return;
    }

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        dispatch(showToast({
          message: 'Each image must be less than 5MB',
          type: 'error'
        }));
        return;
      }

      setImages(prev => [...prev, file]);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Handle camera captured image
  const handleCameraCapture = async (imageDataUrl) => {
    try {
      setCameraLoading(true);

      // Convert base64 to blob for upload
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();

      // Create file from blob
      const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
        type: 'image/jpeg'
      });

      // Validate file size
      if (file.size > 5 * 1024 * 1024) {
        dispatch(showToast({
          message: 'Image size must be less than 5MB',
          type: 'error'
        }));
        return;
      }

      // Check total image count
      if (images.length >= 10) {
        dispatch(showToast({
          message: 'Maximum 10 images allowed',
          type: 'error'
        }));
        return;
      }

      setImages(prev => [...prev, file]);

      // Create preview
      setImagePreviews(prev => [...prev, imageDataUrl]);

      // Switch back to gallery mode
      setCameraMode(false);

      dispatch(showToast({
        message: 'Image captured successfully!',
        type: 'success'
      }));
    } catch (error) {
      console.error('Camera capture error:', error);
      dispatch(showToast({
        message: 'Failed to process captured image',
        type: 'error'
      }));
    } finally {
      setCameraLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      // Check if using camera mode (has base64 image) or gallery mode (has files)
      const hasCameraImage = data.cameraImage && data.cameraImage.startsWith('data:image/');

      if (!hasCameraImage && images.length === 0) {
        dispatch(showToast({
          message: 'Please add at least one image',
          type: 'error'
        }));
        return;
      }

      if (hasCameraImage) {
        // Camera mode - use the camera API
        const cameraProductData = {
          ...data,
          image: data.cameraImage // Base64 image data
        };

        // Remove cameraImage from the data since it's not needed in the backend
        delete cameraProductData.cameraImage;

        await productService.createProductWithImage(cameraProductData);
      } else {
        // Gallery mode - use existing API
        const formData = new FormData();

        // Basic product info
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('price', data.price);
        formData.append('originalPrice', data.originalPrice || '');
        formData.append('category', data.category);
        formData.append('condition', data.condition);
        formData.append('brand', data.brand || '');
        formData.append('model', data.model || '');
        formData.append('yearOfPurchase', data.yearOfPurchase || '');
        formData.append('negotiable', data.negotiable);

        // Location
        formData.append('location', JSON.stringify({
          college: user.college,
          collegeName: user.collegeName,
          hostel: data.hostel || '',
          block: data.block || '',
          room: data.room || '',
          meetingPoint: data.meetingPoint || '',
          city: data.city || '',
          state: data.state || ''
        }));

        // Warranty
        formData.append('warranty', JSON.stringify({
          hasWarranty: data.hasWarranty || false,
          warrantyPeriod: data.warrantyPeriod || '',
          warrantyDetails: data.warrantyDetails || ''
        }));

        // Contact preferences
        formData.append('contactPreferences', JSON.stringify(data.contactPreferences));

        // Delivery options
        formData.append('deliveryOptions', JSON.stringify(data.deliveryOptions));

        // Tags (filter empty values)
        const tags = data.tags.filter(tag => tag.trim());
        formData.append('tags', JSON.stringify(tags));

        // Images
        images.forEach((image, index) => {
          formData.append('images', image);
        });

        await dispatch(createProduct(formData)).unwrap();
      }

      dispatch(showToast({
        message: 'Product listed successfully!',
        type: 'success'
      }));

      navigate('/marketplace');
    } catch (error) {
      dispatch(showToast({
        message: error || 'Failed to list product',
        type: 'error'
      }));
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const steps = [
    { number: 1, title: 'Basic Info', icon: FiInfo },
    { number: 2, title: 'Images', icon: FiCamera },
    { number: 3, title: 'Details', icon: FiTag },
    { number: 4, title: 'Contact & Delivery', icon: FiMapPin }
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Sell Your Product
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          List your product and connect with buyers in your college community
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            
            return (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isActive 
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : isCompleted
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'border-gray-300 dark:border-gray-600 text-gray-400'
                }`}>
                  {isCompleted ? (
                    <FiCheck className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${
                    isCompleted ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Product Title *
                  </label>
                  <input
                    {...register('title', {
                      required: 'Product title is required',
                      minLength: { value: 5, message: 'Title must be at least 5 characters' },
                      maxLength: { value: 100, message: 'Title cannot exceed 100 characters' }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="e.g., iPhone 13 Pro Max 256GB"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category *
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.icon} {category.label}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                {/* Condition */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Condition *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {conditions.map(condition => (
                      <label
                        key={condition.value}
                        className={`relative flex flex-col p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                          watchCondition === condition.value
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        <input
                          {...register('condition', { required: 'Condition is required' })}
                          type="radio"
                          value={condition.value}
                          className="sr-only"
                        />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {condition.label}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {condition.description}
                        </span>
                        {watchCondition === condition.value && (
                          <FiCheck className="absolute top-2 right-2 w-4 h-4 text-primary-600" />
                        )}
                      </label>
                    ))}
                  </div>
                  {errors.condition && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.condition.message}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description *
                  </label>
                  <textarea
                    {...register('description', {
                      required: 'Description is required',
                      minLength: { value: 20, message: 'Description must be at least 20 characters' },
                      maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
                    })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Describe your product in detail. Include features, condition, reason for selling, etc."
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                {/* Price */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Selling Price (₹) *
                    </label>
                    <div className="relative">
                      <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        {...register('price', {
                          required: 'Price is required',
                          min: { value: 1, message: 'Price must be at least ₹1' },
                          max: { value: 10000000, message: 'Price cannot exceed ₹1 crore' }
                        })}
                        type="number"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="0"
                      />
                    </div>
                    {errors.price && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.price.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Original Price (₹)
                    </label>
                    <div className="relative">
                      <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        {...register('originalPrice', {
                          min: { value: 1, message: 'Original price must be at least ₹1' }
                        })}
                        type="number"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Optional"
                      />
                    </div>
                    {errors.originalPrice && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.originalPrice.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Negotiable */}
                <div className="flex items-center">
                  <input
                    {...register('negotiable')}
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    Price is negotiable
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Images */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Product Images
              </h3>
              
              <div className="space-y-4">
                {/* Upload Method Selection */}
                {!cameraMode && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <button
                      type="button"
                      onClick={() => setCameraMode(false)}
                      className="flex flex-col items-center p-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
                    >
                      <FiUpload className="h-8 w-8 text-gray-400 mb-2" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Upload from Gallery
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Select from device
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCameraMode(true)}
                      className="flex flex-col items-center p-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
                    >
                      <FiCamera className="h-8 w-8 text-gray-400 mb-2" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Capture Using Camera
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Take photo directly
                      </span>
                    </button>
                  </div>
                )}

                {/* Camera Capture Mode */}
                {cameraMode && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-md font-medium text-gray-900 dark:text-white">
                        Capture Photo
                      </h4>
                      <button
                        type="button"
                        onClick={() => setCameraMode(false)}
                        className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                      >
                        ← Back to options
                      </button>
                    </div>

                    <CameraCapture
                      onImageCapture={handleCameraCapture}
                      isLoading={cameraLoading}
                    />
                  </div>
                )}

                {/* Gallery Upload Mode */}
                {!cameraMode && (
                  <>
                    {/* Image Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Upload Images * (Max 10 images, 5MB each)
                      </label>

                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className="cursor-pointer flex flex-col items-center"
                        >
                          <FiUpload className="h-12 w-12 text-gray-400 mb-4" />
                          <span className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Click to upload or drag and drop
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-500">
                            PNG, JPG, GIF up to 5MB each
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Image Previews */}
                    {imagePreviews.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Uploaded Images ({imagePreviews.length}/10)
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <FiX className="h-3 w-3" />
                              </button>
                              {index === 0 && (
                                <span className="absolute bottom-1 left-1 bg-primary-600 text-white text-xs px-1 rounded">
                                  Main
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {images.length === 0 && (
                      <div className="flex items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                        <FiAlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2" />
                        <span className="text-sm text-yellow-700 dark:text-yellow-300">
                          Please add at least one image to continue
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Additional Details */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Additional Details
              </h3>
              
              <div className="space-y-4">
                {/* Brand and Model */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Brand
                    </label>
                    <input
                      {...register('brand')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g., Apple, Samsung, Dell"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Model
                    </label>
                    <input
                      {...register('model')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g., iPhone 13, Galaxy S21"
                    />
                  </div>
                </div>

                {/* Year of Purchase */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Year of Purchase
                  </label>
                  <input
                    {...register('yearOfPurchase', {
                      min: { value: 1900, message: 'Year must be after 1900' },
                      max: { value: new Date().getFullYear(), message: 'Year cannot be in future' }
                    })}
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder={new Date().getFullYear()}
                  />
                  {errors.yearOfPurchase && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.yearOfPurchase.message}
                    </p>
                  )}
                </div>

                {/* Warranty */}
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      {...register('hasWarranty')}
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Product has warranty
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Warranty Period
                      </label>
                      <input
                        {...register('warrantyPeriod')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., 1 year, 6 months"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Warranty Details
                      </label>
                      <input
                        {...register('warrantyDetails')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., International warranty, Service center"
                      />
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tags (Help buyers find your product)
                  </label>
                  {tagFields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2 mb-2">
                      <input
                        {...register(`tags.${index}`)}
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., gaming, wireless, portable"
                      />
                      {tagFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                        >
                          <FiX className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={() => appendTag('')}
                    className="mt-2 inline-flex items-center px-3 py-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-md transition-colors"
                  >
                    <FiPlus className="h-4 w-4 mr-1" />
                    Add Tag
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Contact & Delivery */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Contact & Delivery Options
              </h3>
              
              <div className="space-y-6">
                {/* Location Details */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                    Location Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Hostel/Residence
                      </label>
                      <input
                        {...register('hostel')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., Boys Hostel 1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Block/Wing
                      </label>
                      <input
                        {...register('block')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., Block A"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Room Number
                      </label>
                      <input
                        {...register('room')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., 201"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Meeting Point
                      </label>
                      <input
                        {...register('meetingPoint')}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., Library entrance, Canteen"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Preferences */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                    How can buyers contact you?
                  </h4>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        {...register('contactPreferences.phone')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Phone calls
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        {...register('contactPreferences.chat')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        In-app chat
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        {...register('contactPreferences.email')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Email
                      </span>
                    </label>
                  </div>
                </div>

                {/* Delivery Options */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                    Delivery Options
                  </h4>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        {...register('deliveryOptions.pickup')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Buyer pickup (Recommended)
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        {...register('deliveryOptions.meetup')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Meet at agreed location
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        {...register('deliveryOptions.delivery')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Home delivery (within campus)
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-600">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading.create || isSubmitting}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {(loading.create || isSubmitting) ? (
                <>
                  <LoadingSpinner size="sm" color="white" className="mr-2" />
                  Listing Product...
                </>
              ) : (
                'List Product'
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ProductListingForm;

