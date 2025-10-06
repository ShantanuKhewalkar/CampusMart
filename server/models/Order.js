const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Amount cannot be negative']
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'payment_pending',
      'paid',
      'in_transit',
      'delivered',
      'completed',
      'cancelled',
      'refunded',
      'disputed'
    ],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'upi', 'card', 'net_banking'],
    required: true
  },
  paymentDetails: {
    transactionId: String,
    paymentGateway: String,
    paidAt: Date,
    refundId: String,
    refundedAt: Date
  },
  deliveryDetails: {
    method: {
      type: String,
      enum: ['pickup', 'delivery', 'hostel_delivery'],
      required: true
    },
    address: {
      hostel: String,
      room: String,
      block: String,
      landmark: String,
      instructions: String
    },
    scheduledDate: Date,
    deliveredAt: Date,
    trackingInfo: String
  },
  timeline: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  notes: {
    buyerNotes: String,
    sellerNotes: String,
    adminNotes: String
  },
  rating: {
    buyerRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      ratedAt: Date
    },
    sellerRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      ratedAt: Date
    }
  },
  dispute: {
    isDisputed: {
      type: Boolean,
      default: false
    },
    reason: String,
    description: String,
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    raisedAt: Date,
    resolution: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
orderSchema.index({ buyer: 1 });
orderSchema.index({ seller: 1 });
orderSchema.index({ product: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ createdAt: -1 });

// Generate unique order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.orderNumber = `CM${timestamp}${random}`.toUpperCase();
  }
  next();
});

// Add timeline entry when status changes
orderSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.timeline.push({
      status: this.status,
      timestamp: new Date(),
      note: `Order status changed to ${this.status}`
    });
  }
  next();
});

// Method to update order status
orderSchema.methods.updateStatus = function(newStatus, note = '', updatedBy = null) {
  this.status = newStatus;
  this.timeline.push({
    status: newStatus,
    timestamp: new Date(),
    note: note || `Order status changed to ${newStatus}`,
    updatedBy
  });
  return this.save();
};

// Method to add rating
orderSchema.methods.addRating = function(raterType, rating, review = '') {
  if (raterType === 'buyer') {
    this.rating.buyerRating = {
      rating,
      review,
      ratedAt: new Date()
    };
  } else if (raterType === 'seller') {
    this.rating.sellerRating = {
      rating,
      review,
      ratedAt: new Date()
    };
  }
  return this.save();
};

// Method to raise dispute
orderSchema.methods.raiseDispute = function(reason, description, raisedBy) {
  this.dispute = {
    isDisputed: true,
    reason,
    description,
    raisedBy,
    raisedAt: new Date()
  };
  this.status = 'disputed';
  return this.save();
};

// Static method to get order statistics
orderSchema.statics.getOrderStats = async function(userId, userType = 'buyer') {
  const matchCondition = userType === 'buyer' ? { buyer: userId } : { seller: userId };
  
  const stats = await this.aggregate([
    { $match: matchCondition },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);

  return stats;
};

module.exports = mongoose.model('Order', orderSchema);
