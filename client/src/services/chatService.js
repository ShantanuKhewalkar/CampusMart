import api, { endpoints, createFormData } from './api';

const chatService = {
  // Get all chats for user
  getChats: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.chat.list}?${queryString}` : endpoints.chat.list;
    const response = await api.get(url);
    return response;
  },

  // Get single chat with messages
  getChat: async (id, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoints.chat.get(id)}?${queryString}` : endpoints.chat.get(id);
    const response = await api.get(url);
    return response;
  },

  // Create new chat
  createChat: async (chatData) => {
    const response = await api.post(endpoints.chat.create, chatData);
    return response;
  },

  // Send message
  sendMessage: async (chatId, messageData) => {
    // Handle image message
    if (messageData.image) {
      const formData = createFormData(messageData);
      const response = await api.post(endpoints.chat.messages(chatId), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } else {
      const response = await api.post(endpoints.chat.messages(chatId), messageData);
      return response;
    }
  },

  // Edit message
  editMessage: async (chatId, messageId, content) => {
    const response = await api.put(endpoints.chat.editMessage(chatId, messageId), { content });
    return response;
  },

  // Delete message
  deleteMessage: async (chatId, messageId) => {
    const response = await api.delete(endpoints.chat.deleteMessage(chatId, messageId));
    return response;
  },

  // Mark chat as read
  markChatAsRead: async (chatId) => {
    const response = await api.put(endpoints.chat.markRead(chatId));
    return response;
  },

  // Get unread message count
  getUnreadCount: async () => {
    const response = await api.get(endpoints.chat.unreadCount);
    return response;
  },

  // Get chat messages with pagination
  getChatMessages: async (chatId, page = 1, limit = 50) => {
    const params = { page, limit };
    const queryString = new URLSearchParams(params).toString();
    const url = `${endpoints.chat.get(chatId)}?${queryString}`;
    const response = await api.get(url);
    return response;
  },

  // Search chats
  searchChats: async (searchTerm) => {
    const params = { search: searchTerm };
    return chatService.getChats(params);
  },
};

export default chatService;
