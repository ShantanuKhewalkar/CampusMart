import { io } from 'socket.io-client';
import { store } from '../store';
import {
  setConnected,
  setOnlineUsers,
  addMessage,
  setTyping,
  addNewChat,
  updateChatReadStatus,
  incrementUnreadCount,
} from '../store/slices/chatSlice';
import { showToast, addNotification } from '../store/slices/uiSlice';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  // Initialize socket connection
  connect(token) {
    if (this.socket) {
      this.disconnect();
    }

    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
    
    this.socket = io(socketUrl, {
      auth: {
        token: token,
      },
      transports: ['websocket', 'polling'],
    });

    this.setupEventListeners();
    return this.socket;
  }

  // Disconnect socket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      store.dispatch(setConnected(false));
    }
  }

  // Setup event listeners
  setupEventListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('🔌 Connected to chat server');
      this.isConnected = true;
      store.dispatch(setConnected(true));
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected from chat server:', reason);
      this.isConnected = false;
      store.dispatch(setConnected(false));
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Connection error:', error);
      store.dispatch(showToast({
        message: 'Failed to connect to chat server',
        type: 'error'
      }));
    });

    // Chat events
    this.socket.on('connected', (data) => {
      console.log('✅ Chat server ready:', data.message);
    });

    this.socket.on('users:online', (users) => {
      store.dispatch(setOnlineUsers(users));
    });

    this.socket.on('message:new', (message) => {
      store.dispatch(addMessage(message));
      
      // Show notification if not in current chat
      const state = store.getState();
      const currentChatId = state.chat.currentChat?._id;
      
      if (message.chat !== currentChatId) {
        store.dispatch(incrementUnreadCount(message.chat));
        store.dispatch(addNotification({
          type: 'message',
          title: 'New Message',
          message: `${message.sender.name}: ${message.content.substring(0, 50)}...`,
          data: { chatId: message.chat, messageId: message._id }
        }));
      }
    });

    this.socket.on('typing:start', ({ userId, userName }) => {
      store.dispatch(setTyping({ userId, userName, isTyping: true }));
    });

    this.socket.on('typing:stop', ({ userId }) => {
      store.dispatch(setTyping({ userId, isTyping: false }));
    });

    this.socket.on('message:read', ({ userId, readAt }) => {
      // Handle read receipts
      console.log(`Message read by ${userId} at ${readAt}`);
    });

    this.socket.on('chat:new', (chat) => {
      store.dispatch(addNewChat(chat));
      store.dispatch(addNotification({
        type: 'chat',
        title: 'New Chat',
        message: `New chat started for ${chat.product.title}`,
        data: { chatId: chat._id }
      }));
    });

    this.socket.on('chat:joined', ({ chat, messages }) => {
      console.log('📨 Joined chat:', chat._id);
    });

    this.socket.on('chat:user_joined', ({ userId, userName }) => {
      console.log(`👋 ${userName} joined the chat`);
    });

    this.socket.on('chat:user_left', ({ userId, userName }) => {
      console.log(`👋 ${userName} left the chat`);
    });

    // Error handling
    this.socket.on('error', (error) => {
      console.error('❌ Socket error:', error);
      store.dispatch(showToast({
        message: error.message || 'Chat error occurred',
        type: 'error'
      }));
    });
  }

  // Join a chat room
  joinChat(chatId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('chat:join', { chatId });
    }
  }

  // Leave a chat room
  leaveChat(chatId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('chat:leave', { chatId });
    }
  }

  // Send a message
  sendMessage(chatId, content, messageType = 'text') {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:send', {
        chatId,
        content,
        messageType
      });
    }
  }

  // Start typing indicator
  startTyping(chatId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing:start', { chatId });
    }
  }

  // Stop typing indicator
  stopTyping(chatId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing:stop', { chatId });
    }
  }

  // Mark message as read
  markMessageAsRead(chatId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:read', { chatId });
    }
  }

  // Get user's chats
  getChats() {
    if (this.socket && this.isConnected) {
      this.socket.emit('chats:get');
    }
  }

  // Create new chat
  createChat(productId, sellerId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('chat:create', { productId, sellerId });
    }
  }

  // Check if connected
  isSocketConnected() {
    return this.socket && this.isConnected;
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
