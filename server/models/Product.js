const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'books',
      'electronics',
      'clothing',
      'furniture',
      'vehicles',
      'sports',
      'home-appliances',
      'mobile-phones',
      'laptops',
      'bikes',
      'cars',
      'fashion',
      'beauty',
      'toys',
      'music',
      'art',
      'stationery',
      'kitchen',
      'tools',
      'accessories',
      'other'
    ]
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['new', 'like-new', 'good', 'fair', 'poor']
  },
  images: [{
    public_id: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    }
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  availability: {
    type: String,
    enum: ['available', 'sold', 'reserved'],
    default: 'available'
  },
  location: {
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: true
    },
    collegeName: {
      type: String,
      required: true
    },
    hostel: String,
    block: String,
    room: String,
    meetingPoint: String,
    city: String,
    state: String
  },
  
  // OLX-like features
  brand: {
    type: String,
    trim: true
  },
  model: {
    type: String,
    trim: true
  },
  yearOfPurchase: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear()
  },
  warranty: {
    hasWarranty: {
      type: Boolean,
      default: false
    },
    warrantyPeriod: String,
    warrantyDetails: String
  },
  
  // Negotiation
  negotiable: {
    type: Boolean,
    default: true
  },
  
  // Contact preferences
  contactPreferences: {
    phone: {
      type: Boolean,
      default: true
    },
    chat: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    }
  },
  
  // Delivery options
  deliveryOptions: {
    pickup: {
      type: Boolean,
      default: true
    },
    delivery: {
      type: Boolean,
      default: false
    },
    meetup: {
      type: Boolean,
      default: true
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPromoted: {
    type: Boolean,
    default: false
  },
  promotedUntil: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  reportCount: {
    type: Number,
    default: 0
  },
  reports: [{
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: ['spam', 'inappropriate', 'fake', 'sold-elsewhere', 'other']
    },
    description: String,
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
productSchema.index({ seller: 1 });
productSchema.index({ category: 1 });
productSchema.index({ availability: 1 });
productSchema.index({ 'location.college': 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for like count
productSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Method to check if user has liked the product
productSchema.methods.isLikedBy = function(userId) {
  return this.likes.some(like => like.user.toString() === userId.toString());
};

// Method to toggle like
productSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.findIndex(like => like.user.toString() === userId.toString());
  
  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
    return false; // unliked
  } else {
    this.likes.push({ user: userId });
    return true; // liked
  }
};

// Pre-save middleware to update tags
productSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isModified('description')) {
    // Extract potential tags from title and description
    const words = (this.title + ' ' + this.description)
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2)
      .slice(0, 10); // Limit to 10 auto-generated tags
    
    this.tags = [...new Set([...this.tags, ...words])];
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
