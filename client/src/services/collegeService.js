import api from './api';

// Helper function to create FormData
const createFormData = (data) => {
  const formData = new FormData();
  
  Object.keys(data).forEach(key => {
    if (data[key] !== null && data[key] !== undefined) {
      if (typeof data[key] === 'object' && !(data[key] instanceof File)) {
        formData.append(key, JSON.stringify(data[key]));
      } else {
        formData.append(key, data[key]);
      }
    }
  });
  
  return formData;
};

// Add college endpoints to the existing endpoints object
const collegeEndpoints = {
  list: '/api/colleges',
  create: '/api/colleges/register',
  get: (id) => `/api/colleges/${id}`,
  update: (id) => `/api/colleges/${id}`,
  verify: (id) => `/api/colleges/${id}/verify`,
  delete: (id) => `/api/colleges/${id}`,
  nearby: '/api/colleges/nearby',
  byEmailDomain: (email) => `/api/colleges/domain/${email}`,
  stats: (id) => `/api/colleges/${id}/stats`,
  addPartner: (id, partnerId) => `/api/colleges/${id}/partners/${partnerId}`,
  removePartner: (id, partnerId) => `/api/colleges/${id}/partners/${partnerId}`,
};

const collegeService = {
  // Get all colleges with filters
  getColleges: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${collegeEndpoints.list}?${queryString}` : collegeEndpoints.list;
    const response = await api.get(url);
    return response;
  },

  // Get single college
  getCollege: async (id) => {
    const response = await api.get(collegeEndpoints.get(id));
    return response;
  },

  // Register new college
  registerCollege: async (collegeData) => {
    // collegeData is already a FormData object from the component
    const response = await api.post(collegeEndpoints.create, collegeData);
    return response;
  },

  // Update college (Admin only)
  updateCollege: async (id, collegeData) => {
    const formData = createFormData(collegeData);
    const response = await api.put(collegeEndpoints.update(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Verify college (Admin only)
  verifyCollege: async (id) => {
    const response = await api.put(collegeEndpoints.verify(id));
    return response;
  },

  // Delete college (Admin only)
  deleteCollege: async (id) => {
    const response = await api.delete(collegeEndpoints.delete(id));
    return response;
  },

  // Get nearby colleges
  getNearbyColleges: async (city, state, maxDistance = 50) => {
    const params = { city, state, maxDistance };
    const queryString = new URLSearchParams(params).toString();
    const url = `${collegeEndpoints.nearby}?${queryString}`;
    const response = await api.get(url);
    return response;
  },

  // Get college by email domain
  getCollegeByEmailDomain: async (email) => {
    const response = await api.get(collegeEndpoints.byEmailDomain(email));
    return response;
  },

  // Get college statistics
  getCollegeStats: async (id) => {
    const response = await api.get(collegeEndpoints.stats(id));
    return response;
  },

  // Add partner college (Admin only)
  addPartnerCollege: async (collegeId, partnerId) => {
    const response = await api.post(collegeEndpoints.addPartner(collegeId, partnerId));
    return response;
  },

  // Remove partner college (Admin only)
  removePartnerCollege: async (collegeId, partnerId) => {
    const response = await api.delete(collegeEndpoints.removePartner(collegeId, partnerId));
    return response;
  },

  // Search colleges
  searchColleges: async (searchTerm, filters = {}) => {
    const params = {
      search: searchTerm,
      ...filters,
    };
    return collegeService.getColleges(params);
  },

  // Get colleges by city
  getCollegesByCity: async (city, params = {}) => {
    const searchParams = {
      city,
      ...params,
    };
    return collegeService.getColleges(searchParams);
  },

  // Get colleges by state
  getCollegesByState: async (state, params = {}) => {
    const searchParams = {
      state,
      ...params,
    };
    return collegeService.getColleges(searchParams);
  },

  // Get colleges by type
  getCollegesByType: async (type, params = {}) => {
    const searchParams = {
      type,
      ...params,
    };
    return collegeService.getColleges(searchParams);
  },

  // Get verified colleges only
  getVerifiedColleges: async (params = {}) => {
    const searchParams = {
      verified: 'true',
      ...params,
    };
    return collegeService.getColleges(searchParams);
  },

  // Get unverified colleges (Admin only)
  getUnverifiedColleges: async (params = {}) => {
    const searchParams = {
      verified: 'false',
      ...params,
    };
    return collegeService.getColleges(searchParams);
  },

  // Check if email domain is supported
  checkEmailDomain: async (email) => {
    try {
      const response = await collegeService.getCollegeByEmailDomain(email);
      return {
        supported: true,
        college: response.data.college
      };
    } catch (error) {
      return {
        supported: false,
        college: null
      };
    }
  },

  // Get college options for dropdown
  getCollegeOptions: async () => {
    try {
      const response = await collegeService.getVerifiedColleges({ limit: 1000 });
      return response.data.colleges.map(college => ({
        value: college._id,
        label: college.name,
        shortName: college.shortName,
        city: college.address.city,
        state: college.address.state
      }));
    } catch (error) {
      console.error('Error fetching college options:', error);
      return [];
    }
  },

  // Validate college registration data
  validateCollegeData: (collegeData) => {
    const errors = {};

    if (!collegeData.name || collegeData.name.trim().length < 3) {
      errors.name = 'College name must be at least 3 characters long';
    }

    if (!collegeData.shortName || collegeData.shortName.trim().length < 2) {
      errors.shortName = 'Short name must be at least 2 characters long';
    }

    if (!collegeData.contact?.email || !/^\S+@\S+\.\S+$/.test(collegeData.contact.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!collegeData.contact?.phone || !/^\+?[\d\s-()]+$/.test(collegeData.contact.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }

    if (!collegeData.address?.city || collegeData.address.city.trim().length < 2) {
      errors.city = 'City is required';
    }

    if (!collegeData.address?.state || collegeData.address.state.trim().length < 2) {
      errors.state = 'State is required';
    }

    if (!collegeData.address?.pincode || !/^\d{6}$/.test(collegeData.address.pincode)) {
      errors.pincode = 'Please enter a valid 6-digit pincode';
    }

    if (!collegeData.emailDomains || collegeData.emailDomains.length === 0) {
      errors.emailDomains = 'At least one email domain is required';
    } else {
      const invalidDomains = collegeData.emailDomains.filter(domain => 
        !domain.startsWith('@') || !/^@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)
      );
      if (invalidDomains.length > 0) {
        errors.emailDomains = 'Please enter valid email domains (e.g., @college.edu)';
      }
    }

    if (collegeData.establishedYear && 
        (collegeData.establishedYear < 1800 || collegeData.establishedYear > new Date().getFullYear())) {
      errors.establishedYear = 'Please enter a valid establishment year';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};

export default collegeService;
