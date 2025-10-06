const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Track read status for each participant
  readStatus: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastReadAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
chatSchema.index({ participants: 1 });
chatSchema.index({ product: 1 });
chatSchema.index({ lastActivity: -1 });
chatSchema.index({ 'participants': 1, 'product': 1 }, { unique: true });

// Method to get unread message count for a user
chatSchema.methods.getUnreadCount = async function(userId) {
  const Message = mongoose.model('Message');
  const userReadStatus = this.readStatus.find(
    status => status.user.toString() === userId.toString()
  );
  
  if (!userReadStatus) {
    return 0;
  }

  const unreadCount = await Message.countDocuments({
    chat: this._id,
    sender: { $ne: userId },
    createdAt: { $gt: userReadStatus.lastReadAt }
  });

  return unreadCount;
};

// Method to mark messages as read for a user
chatSchema.methods.markAsRead = function(userId) {
  const userReadStatus = this.readStatus.find(
    status => status.user.toString() === userId.toString()
  );

  if (userReadStatus) {
    userReadStatus.lastReadAt = new Date();
  } else {
    this.readStatus.push({
      user: userId,
      lastReadAt: new Date()
    });
  }

  return this.save();
};

// Static method to find or create chat
chatSchema.statics.findOrCreateChat = async function(buyerId, sellerId, productId) {
  let chat = await this.findOne({
    participants: { $all: [buyerId, sellerId] },
    product: productId
  }).populate('participants', 'name avatar email college')
    .populate('product', 'title price images availability')
    .populate('lastMessage');

  if (!chat) {
    chat = await this.create({
      participants: [buyerId, sellerId],
      product: productId,
      readStatus: [
        { user: buyerId, lastReadAt: new Date() },
        { user: sellerId, lastReadAt: new Date() }
      ]
    });

    chat = await this.findById(chat._id)
      .populate('participants', 'name avatar email college')
      .populate('product', 'title price images availability')
      .populate('lastMessage');
  }

  return chat;
};

module.exports = mongoose.model('Chat', chatSchema);
