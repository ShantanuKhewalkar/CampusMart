import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';

// Async thunks
export const getChats = createAsyncThunk(
  'chat/getChats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await chatService.getChats(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch chats');
    }
  }
);

export const getChat = createAsyncThunk(
  'chat/getChat',
  async ({ id, params }, { rejectWithValue }) => {
    try {
      const response = await chatService.getChat(id, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch chat');
    }
  }
);

export const createChat = createAsyncThunk(
  'chat/createChat',
  async (chatData, { rejectWithValue }) => {
    try {
      const response = await chatService.createChat(chatData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create chat');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ chatId, messageData }, { rejectWithValue }) => {
    try {
      const response = await chatService.sendMessage(chatId, messageData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send message');
    }
  }
);

export const markChatAsRead = createAsyncThunk(
  'chat/markChatAsRead',
  async (chatId, { rejectWithValue }) => {
    try {
      await chatService.markChatAsRead(chatId);
      return chatId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark chat as read');
    }
  }
);

export const getUnreadCount = createAsyncThunk(
  'chat/getUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatService.getUnreadCount();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get unread count');
    }
  }
);

// Initial state
const initialState = {
  chats: [],
  currentChat: null,
  messages: [],
  onlineUsers: [],
  unreadCount: 0,
  typing: {},
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalMessages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  loading: false,
  messagesLoading: false,
  sendingMessage: false,
  error: null,
  connected: false,
};

// Chat slice
const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentChat: (state) => {
      state.currentChat = null;
      state.messages = [];
      state.typing = {};
    },
    setConnected: (state, action) => {
      state.connected = action.payload;
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addMessage: (state, action) => {
      const message = action.payload;
      
      // Add to messages if it's for current chat
      if (state.currentChat && message.chat === state.currentChat._id) {
        const existingIndex = state.messages.findIndex(m => m._id === message._id);
        if (existingIndex === -1) {
          state.messages.push(message);
        }
      }
      
      // Update last message in chats list
      const chatIndex = state.chats.findIndex(c => c._id === message.chat);
      if (chatIndex !== -1) {
        state.chats[chatIndex].lastMessage = message;
        state.chats[chatIndex].lastActivity = message.createdAt;
        
        // Move chat to top
        const chat = state.chats.splice(chatIndex, 1)[0];
        state.chats.unshift(chat);
      }
    },
    updateMessage: (state, action) => {
      const updatedMessage = action.payload;
      const messageIndex = state.messages.findIndex(m => m._id === updatedMessage._id);
      if (messageIndex !== -1) {
        state.messages[messageIndex] = updatedMessage;
      }
    },
    removeMessage: (state, action) => {
      const messageId = action.payload;
      state.messages = state.messages.filter(m => m._id !== messageId);
    },
    setTyping: (state, action) => {
      const { userId, userName, isTyping } = action.payload;
      if (isTyping) {
        state.typing[userId] = userName;
      } else {
        delete state.typing[userId];
      }
    },
    updateChatReadStatus: (state, action) => {
      const { chatId, userId } = action.payload;
      const chatIndex = state.chats.findIndex(c => c._id === chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].unreadCount = 0;
      }
    },
    incrementUnreadCount: (state, action) => {
      const chatId = action.payload;
      const chatIndex = state.chats.findIndex(c => c._id === chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].unreadCount = (state.chats[chatIndex].unreadCount || 0) + 1;
      }
      state.unreadCount += 1;
    },
    addNewChat: (state, action) => {
      const newChat = action.payload;
      const existingIndex = state.chats.findIndex(c => c._id === newChat._id);
      if (existingIndex === -1) {
        state.chats.unshift(newChat);
      }
    },
    sortChatsByActivity: (state) => {
      state.chats.sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Chats
      .addCase(getChats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getChats.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload.data.chats;
        state.pagination = action.payload.data.pagination;
      })
      .addCase(getChats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Chat
      .addCase(getChat.pending, (state) => {
        state.messagesLoading = true;
        state.error = null;
      })
      .addCase(getChat.fulfilled, (state, action) => {
        state.messagesLoading = false;
        state.currentChat = action.payload.data.chat;
        state.messages = action.payload.data.messages;
        state.pagination = action.payload.data.pagination;
        state.typing = {};
      })
      .addCase(getChat.rejected, (state, action) => {
        state.messagesLoading = false;
        state.error = action.payload;
      })
      // Create Chat
      .addCase(createChat.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createChat.fulfilled, (state, action) => {
        state.loading = false;
        const newChat = action.payload.data.chat;
        const existingIndex = state.chats.findIndex(c => c._id === newChat._id);
        if (existingIndex === -1) {
          state.chats.unshift(newChat);
        }
      })
      .addCase(createChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.sendingMessage = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sendingMessage = false;
        // Message will be added via socket event
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sendingMessage = false;
        state.error = action.payload;
      })
      // Mark Chat as Read
      .addCase(markChatAsRead.fulfilled, (state, action) => {
        const chatId = action.payload;
        const chatIndex = state.chats.findIndex(c => c._id === chatId);
        if (chatIndex !== -1) {
          const oldUnreadCount = state.chats[chatIndex].unreadCount || 0;
          state.chats[chatIndex].unreadCount = 0;
          state.unreadCount = Math.max(0, state.unreadCount - oldUnreadCount);
        }
      })
      // Get Unread Count
      .addCase(getUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.data.unreadCount;
      });
  },
});

export const {
  clearError,
  clearCurrentChat,
  setConnected,
  setOnlineUsers,
  addMessage,
  updateMessage,
  removeMessage,
  setTyping,
  updateChatReadStatus,
  incrementUnreadCount,
  addNewChat,
  sortChatsByActivity,
} = chatSlice.actions;

export default chatSlice.reducer;
