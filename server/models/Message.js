const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'system'],
    default: 'text'
  },
  image: {
    public_id: String,
    url: String
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  // For system messages (e.g., "Product marked as sold")
  systemData: {
    action: {
      type: String,
      enum: ['product_sold', 'product_available', 'price_updated', 'chat_started']
    },
    metadata: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for better query performance
messageSchema.index({ chat: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });
messageSchema.index({ createdAt: -1 });

// Pre-save middleware to update chat's last message and activity
messageSchema.post('save', async function(doc) {
  try {
    const Chat = mongoose.model('Chat');
    await Chat.findByIdAndUpdate(doc.chat, {
      lastMessage: doc._id,
      lastActivity: doc.createdAt
    });
  } catch (error) {
    console.error('Error updating chat last message:', error);
  }
});

// Method to soft delete message
messageSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.content = 'This message has been deleted';
  return this.save();
};

// Method to edit message
messageSchema.methods.editMessage = function(newContent) {
  this.content = newContent;
  this.isEdited = true;
  this.editedAt = new Date();
  return this.save();
};

// Static method to create system message
messageSchema.statics.createSystemMessage = async function(chatId, action, metadata = {}) {
  const systemMessages = {
    chat_started: 'Chat started',
    product_sold: 'Product has been marked as sold',
    product_available: 'Product is now available again',
    price_updated: `Price updated to ₹${metadata.newPrice}`
  };

  const message = await this.create({
    chat: chatId,
    sender: null, // System message has no sender
    content: systemMessages[action] || 'System notification',
    messageType: 'system',
    systemData: {
      action,
      metadata
    }
  });

  return message;
};

module.exports = mongoose.model('Message', messageSchema);
