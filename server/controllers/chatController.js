const { validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Product = require('../models/Product');
const User = require('../models/User');
const { uploadImage } = require('../config/cloudinary');
const { bufferToBase64 } = require('../middleware/uploadMiddleware');

// @desc    Get all chats for authenticated user
// @route   GET /api/chats
// @access  Private
const getChats = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const chats = await Chat.find({
      participants: req.user._id,
      isActive: true
    })
    .populate('participants', 'name avatar email college')
    .populate('product', 'title price images availability seller')
    .populate({
      path: 'lastMessage',
      populate: {
        path: 'sender',
        select: 'name avatar'
      }
    })
    .sort({ lastActivity: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

    // Add unread count for each chat
    const chatsWithUnreadCount = await Promise.all(
      chats.map(async (chat) => {
        const unreadCount = await Message.countDocuments({
          chat: chat._id,
          sender: { $ne: req.user._id },
          createdAt: { 
            $gt: chat.readStatus.find(
              status => status.user.toString() === req.user._id.toString()
            )?.lastReadAt || new Date(0)
          }
        });

        return {
          ...chat,
          unreadCount
        };
      })
    );

    const totalChats = await Chat.countDocuments({
      participants: req.user._id,
      isActive: true
    });

    res.status(200).json({
      success: true,
      data: {
        chats: chatsWithUnreadCount,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(totalChats / Number(limit)),
          totalChats,
          hasNextPage: Number(page) < Math.ceil(totalChats / Number(limit)),
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching chats'
    });
  }
};

// @desc    Get single chat with messages
// @route   GET /api/chats/:id
// @access  Private
const getChat = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Find chat and verify user is a participant
    const chat = await Chat.findById(id)
      .populate('participants', 'name avatar email college phone')
      .populate('product', 'title price images availability seller location')
      .lean();

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is a participant
    const isParticipant = chat.participants.some(
      participant => participant._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    // Get messages with pagination
    const skip = (Number(page) - 1) * Number(limit);

    const messages = await Message.find({ 
      chat: id,
      isDeleted: false 
    })
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

    const totalMessages = await Message.countDocuments({ 
      chat: id,
      isDeleted: false 
    });

    // Mark messages as read
    await Chat.findByIdAndUpdate(id, {
      $set: {
        'readStatus.$[elem].lastReadAt': new Date()
      }
    }, {
      arrayFilters: [{ 'elem.user': req.user._id }]
    });

    res.status(200).json({
      success: true,
      data: {
        chat,
        messages: messages.reverse(), // Reverse to show oldest first
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(totalMessages / Number(limit)),
          totalMessages,
          hasNextPage: Number(page) < Math.ceil(totalMessages / Number(limit)),
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching chat'
    });
  }
};

// @desc    Create or get existing chat
// @route   POST /api/chats
// @access  Private
const createChat = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { productId, sellerId } = req.body;

    // Verify product exists
    const product = await Product.findById(productId).populate('seller');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Verify seller exists
    const seller = await User.findById(sellerId || product.seller._id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    // Check if user is trying to chat with themselves
    if (seller._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create chat with yourself'
      });
    }

    // Find or create chat
    const chat = await Chat.findOrCreateChat(
      req.user._id,
      seller._id,
      productId
    );

    // Create initial system message if this is a new chat
    if (!chat.lastMessage) {
      await Message.createSystemMessage(chat._id, 'chat_started');
    }

    res.status(201).json({
      success: true,
      message: 'Chat created successfully',
      data: {
        chat
      }
    });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating chat'
    });
  }
};

// @desc    Send message in chat
// @route   POST /api/chats/:id/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { content, messageType = 'text' } = req.body;

    // Find chat and verify user is a participant
    const chat = await Chat.findById(id);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    const isParticipant = chat.participants.some(
      participant => participant.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    let messageData = {
      chat: id,
      sender: req.user._id,
      content: content.trim(),
      messageType
    };

    // Handle image message
    if (messageType === 'image' && req.file) {
      try {
        const base64Image = bufferToBase64(req.file.buffer, req.file.mimetype);
        const uploadResult = await uploadImage(base64Image, 'campusmart/chat-images');
        
        messageData.image = {
          public_id: uploadResult.public_id,
          url: uploadResult.url
        };
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to upload image'
        });
      }
    }

    // Create message
    const message = await Message.create(messageData);
    await message.populate('sender', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        message
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message'
    });
  }
};

// @desc    Edit message
// @route   PUT /api/chats/:chatId/messages/:messageId
// @access  Private
const editMessage = async (req, res) => {
  try {
    const { chatId, messageId } = req.params;
    const { content } = req.body;

    // Find message and verify ownership
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages'
      });
    }

    if (message.chat.toString() !== chatId) {
      return res.status(400).json({
        success: false,
        message: 'Message does not belong to this chat'
      });
    }

    // Check if message is too old to edit (24 hours)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if (message.createdAt < twentyFourHoursAgo) {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit messages older than 24 hours'
      });
    }

    // Edit message
    await message.editMessage(content.trim());
    await message.populate('sender', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Message edited successfully',
      data: {
        message
      }
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while editing message'
    });
  }
};

// @desc    Delete message
// @route   DELETE /api/chats/:chatId/messages/:messageId
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { chatId, messageId } = req.params;

    // Find message and verify ownership
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }

    if (message.chat.toString() !== chatId) {
      return res.status(400).json({
        success: false,
        message: 'Message does not belong to this chat'
      });
    }

    // Soft delete message
    await message.softDelete();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting message'
    });
  }
};

// @desc    Mark chat as read
// @route   PUT /api/chats/:id/read
// @access  Private
const markChatAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const chat = await Chat.findById(id);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is a participant
    const isParticipant = chat.participants.some(
      participant => participant.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    await chat.markAsRead(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Chat marked as read'
    });
  } catch (error) {
    console.error('Mark chat as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking chat as read'
    });
  }
};

// @desc    Get unread message count
// @route   GET /api/chats/unread-count
// @access  Private
const getUnreadCount = async (req, res) => {
  try {
    const userChats = await Chat.find({
      participants: req.user._id,
      isActive: true
    }).lean();

    let totalUnreadCount = 0;

    for (const chat of userChats) {
      const userReadStatus = chat.readStatus.find(
        status => status.user.toString() === req.user._id.toString()
      );

      if (userReadStatus) {
        const unreadCount = await Message.countDocuments({
          chat: chat._id,
          sender: { $ne: req.user._id },
          createdAt: { $gt: userReadStatus.lastReadAt }
        });
        totalUnreadCount += unreadCount;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        unreadCount: totalUnreadCount
      }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting unread count'
    });
  }
};

module.exports = {
  getChats,
  getChat,
  createChat,
  sendMessage,
  editMessage,
  deleteMessage,
  markChatAsRead,
  getUnreadCount
};
