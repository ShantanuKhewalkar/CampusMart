const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'College name is required'],
    trim: true,
    maxLength: [100, 'College name cannot exceed 100 characters']
  },
  shortName: {
    type: String,
    required: [true, 'College short name is required'],
    trim: true,
    maxLength: [20, 'Short name cannot exceed 20 characters'],
    unique: true
  },
  type: {
    type: String,
    enum: ['university', 'college', 'institute', 'school'],
    default: 'college'
  },
  address: {
    street: String,
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    country: {
      type: String,
      default: 'India'
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required']
    }
  },
  contact: {
    email: {
      type: String,
      required: [true, 'College email is required'],
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required']
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
    }
  },
  emailDomains: [{
    type: String,
    required: true,
    match: [/^@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email domain (e.g., @college.edu)']
  }],
  logo: {
    public_id: String,
    url: String
  },
  description: {
    type: String,
    maxLength: [500, 'Description cannot exceed 500 characters']
  },
  establishedYear: {
    type: Number,
    min: [1800, 'Established year cannot be before 1800'],
    max: [new Date().getFullYear(), 'Established year cannot be in the future']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [{
    name: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  tradingSettings: {
    allowInterCollegeTrade: {
      type: Boolean,
      default: true
    },
    maxTradeDistance: {
      type: Number,
      default: 50, // in kilometers
      min: [1, 'Distance must be at least 1 km'],
      max: [500, 'Distance cannot exceed 500 km']
    },
    partnerColleges: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College'
    }]
  },
  statistics: {
    totalStudents: {
      type: Number,
      default: 0
    },
    totalProducts: {
      type: Number,
      default: 0
    },
    totalTransactions: {
      type: Number,
      default: 0
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  adminUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Indexes for better performance
collegeSchema.index({ name: 'text', shortName: 'text' });
collegeSchema.index({ 'address.city': 1, 'address.state': 1 });
collegeSchema.index({ isActive: 1, isVerified: 1 });
collegeSchema.index({ emailDomains: 1 });

// Virtual for full address
collegeSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  return `${addr.street ? addr.street + ', ' : ''}${addr.city}, ${addr.state} ${addr.pincode}, ${addr.country}`;
});

// Method to check if email domain is allowed
collegeSchema.methods.isEmailDomainAllowed = function(email) {
  const emailDomain = '@' + email.split('@')[1];
  return this.emailDomains.includes(emailDomain);
};

// Method to add partner college
collegeSchema.methods.addPartnerCollege = function(collegeId) {
  if (!this.tradingSettings.partnerColleges.includes(collegeId)) {
    this.tradingSettings.partnerColleges.push(collegeId);
  }
};

// Method to remove partner college
collegeSchema.methods.removePartnerCollege = function(collegeId) {
  this.tradingSettings.partnerColleges = this.tradingSettings.partnerColleges.filter(
    id => !id.equals(collegeId)
  );
};

// Static method to find colleges by email domain
collegeSchema.statics.findByEmailDomain = function(email) {
  const emailDomain = '@' + email.split('@')[1];
  return this.findOne({ 
    emailDomains: emailDomain,
    isActive: true,
    isVerified: true
  });
};

// Static method to find nearby colleges
collegeSchema.statics.findNearbyColleges = function(city, state, maxDistance = 50) {
  return this.find({
    'address.city': { $regex: city, $options: 'i' },
    'address.state': { $regex: state, $options: 'i' },
    isActive: true,
    isVerified: true
  });
};

// Pre-save middleware
collegeSchema.pre('save', function(next) {
  // Ensure email domains start with @
  this.emailDomains = this.emailDomains.map(domain => {
    return domain.startsWith('@') ? domain : '@' + domain;
  });
  next();
});

module.exports = mongoose.model('College', collegeSchema);
