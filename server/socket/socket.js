const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Chat = require('../models/Chat');
const Message = require('../models/Message');

// Store active users and their socket connections
const activeUsers = new Map();

// Socket authentication middleware
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    if (!user.isActive) {
      return next(new Error('Authentication error: Account deactivated'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    console.error('Socket authentication error:', error);
    next(new Error('Authentication error: Invalid token'));
  }
};

// Main socket handler
const socketHandler = (io) => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`🔌 User ${socket.user.name} connected (${socket.userId})`);
    
    // Store user connection
    activeUsers.set(socket.userId, {
      socketId: socket.id,
      user: socket.user,
      lastSeen: new Date()
    });

    // Emit online users to all clients
    io.emit('users:online', Array.from(activeUsers.values()).map(u => ({
      userId: u.user._id,
      name: u.user.name,
      avatar: u.user.avatar,
      lastSeen: u.lastSeen
    })));

    // Join user to their personal room
    socket.join(`user:${socket.userId}`);

    // Handle joining a chat room
    socket.on('chat:join', async (data) => {
      try {
        const { chatId } = data;
        
        // Verify user is part of this chat
        const chat = await Chat.findById(chatId)
          .populate('participants', 'name avatar')
          .populate('product', 'title images');

        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        const isParticipant = chat.participants.some(
          participant => participant._id.toString() === socket.userId
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Access denied to this chat' });
          return;
        }

        // Join the chat room
        socket.join(`chat:${chatId}`);
        
        // Mark messages as read
        await chat.markAsRead(socket.userId);

        // Get recent messages
        const messages = await Message.find({ chat: chatId })
          .populate('sender', 'name avatar')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();

        // Send chat data and messages
        socket.emit('chat:joined', {
          chat,
          messages: messages.reverse()
        });

        // Notify other participants that user joined
        socket.to(`chat:${chatId}`).emit('chat:user_joined', {
          userId: socket.userId,
          userName: socket.user.name
        });

        console.log(`📨 User ${socket.user.name} joined chat ${chatId}`);
      } catch (error) {
        console.error('Chat join error:', error);
        socket.emit('error', { message: 'Failed to join chat' });
      }
    });

    // Handle leaving a chat room
    socket.on('chat:leave', (data) => {
      try {
        const { chatId } = data;
        socket.leave(`chat:${chatId}`);
        
        // Notify other participants that user left
        socket.to(`chat:${chatId}`).emit('chat:user_left', {
          userId: socket.userId,
          userName: socket.user.name
        });

        console.log(`📤 User ${socket.user.name} left chat ${chatId}`);
      } catch (error) {
        console.error('Chat leave error:', error);
      }
    });

    // Handle sending a message
    socket.on('message:send', async (data) => {
      try {
        const { chatId, content, messageType = 'text' } = data;

        // Verify user is part of this chat
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        const isParticipant = chat.participants.some(
          participant => participant.toString() === socket.userId
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Access denied to this chat' });
          return;
        }

        // Create message
        const message = await Message.create({
          chat: chatId,
          sender: socket.userId,
          content: content.trim(),
          messageType
        });

        // Populate sender info
        await message.populate('sender', 'name avatar');

        // Emit message to all participants in the chat room
        io.to(`chat:${chatId}`).emit('message:new', message);

        // Send push notification to offline users (if implemented)
        const offlineParticipants = chat.participants.filter(
          participantId => !activeUsers.has(participantId.toString()) && 
          participantId.toString() !== socket.userId
        );

        // Here you would implement push notifications for offline users
        // For now, we'll just log it
        if (offlineParticipants.length > 0) {
          console.log(`📱 Would send push notification to ${offlineParticipants.length} offline users`);
        }

        console.log(`💬 Message sent in chat ${chatId} by ${socket.user.name}`);
      } catch (error) {
        console.error('Message send error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing:start', (data) => {
      const { chatId } = data;
      socket.to(`chat:${chatId}`).emit('typing:start', {
        userId: socket.userId,
        userName: socket.user.name
      });
    });

    socket.on('typing:stop', (data) => {
      const { chatId } = data;
      socket.to(`chat:${chatId}`).emit('typing:stop', {
        userId: socket.userId,
        userName: socket.user.name
      });
    });

    // Handle message read receipts
    socket.on('message:read', async (data) => {
      try {
        const { chatId } = data;
        
        const chat = await Chat.findById(chatId);
        if (chat) {
          await chat.markAsRead(socket.userId);
          
          // Notify other participants about read status
          socket.to(`chat:${chatId}`).emit('message:read', {
            userId: socket.userId,
            readAt: new Date()
          });
        }
      } catch (error) {
        console.error('Message read error:', error);
      }
    });

    // Handle getting user's chats
    socket.on('chats:get', async () => {
      try {
        const chats = await Chat.find({
          participants: socket.userId,
          isActive: true
        })
        .populate('participants', 'name avatar college')
        .populate('product', 'title images price availability')
        .populate('lastMessage')
        .sort({ lastActivity: -1 })
        .lean();

        // Add unread count for each chat
        const chatsWithUnreadCount = await Promise.all(
          chats.map(async (chat) => {
            const unreadCount = await chat.getUnreadCount ? 
              await chat.getUnreadCount(socket.userId) : 0;
            return {
              ...chat,
              unreadCount
            };
          })
        );

        socket.emit('chats:list', chatsWithUnreadCount);
      } catch (error) {
        console.error('Get chats error:', error);
        socket.emit('error', { message: 'Failed to get chats' });
      }
    });

    // Handle creating a new chat
    socket.on('chat:create', async (data) => {
      try {
        const { productId, sellerId } = data;

        // Verify product exists and get seller info
        const Product = require('../models/Product');
        const product = await Product.findById(productId).populate('seller');
        
        if (!product) {
          socket.emit('error', { message: 'Product not found' });
          return;
        }

        if (product.seller._id.toString() === socket.userId) {
          socket.emit('error', { message: 'Cannot chat with yourself' });
          return;
        }

        // Create or find existing chat
        const chat = await Chat.findOrCreateChat(
          socket.userId, 
          sellerId || product.seller._id, 
          productId
        );

        socket.emit('chat:created', chat);
        
        // Notify the seller if they're online
        const sellerConnection = activeUsers.get(sellerId || product.seller._id.toString());
        if (sellerConnection) {
          io.to(sellerConnection.socketId).emit('chat:new', chat);
        }

        console.log(`🆕 New chat created between ${socket.user.name} and seller for product ${productId}`);
      } catch (error) {
        console.error('Create chat error:', error);
        socket.emit('error', { message: 'Failed to create chat' });
      }
    });

    // Handle user going offline/disconnecting
    socket.on('disconnect', (reason) => {
      console.log(`🔌 User ${socket.user.name} disconnected (${reason})`);
      
      // Remove user from active users
      activeUsers.delete(socket.userId);
      
      // Emit updated online users list
      io.emit('users:online', Array.from(activeUsers.values()).map(u => ({
        userId: u.user._id,
        name: u.user.name,
        avatar: u.user.avatar,
        lastSeen: u.lastSeen
      })));

      // Update user's last seen
      User.findByIdAndUpdate(socket.userId, { 
        lastLogin: new Date() 
      }, { validateBeforeSave: false }).catch(console.error);
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${socket.user.name}:`, error);
    });

    // Send initial data
    socket.emit('connected', {
      message: 'Connected to CampusMart chat server',
      userId: socket.userId,
      user: socket.user.getPublicProfile()
    });
  });

  // Handle connection errors
  io.on('connect_error', (error) => {
    console.error('Socket.IO connection error:', error);
  });

  console.log('🚀 Socket.IO server initialized');
};

// Utility function to get online users
const getOnlineUsers = () => {
  return Array.from(activeUsers.values()).map(u => ({
    userId: u.user._id,
    name: u.user.name,
    avatar: u.user.avatar,
    lastSeen: u.lastSeen
  }));
};

// Utility function to check if user is online
const isUserOnline = (userId) => {
  return activeUsers.has(userId.toString());
};

// Utility function to send notification to specific user
const sendNotificationToUser = (userId, event, data) => {
  const userConnection = activeUsers.get(userId.toString());
  if (userConnection) {
    io.to(userConnection.socketId).emit(event, data);
    return true;
  }
  return false;
};

module.exports = socketHandler;
module.exports.getOnlineUsers = getOnlineUsers;
module.exports.isUserOnline = isUserOnline;
module.exports.sendNotificationToUser = sendNotificationToUser;
