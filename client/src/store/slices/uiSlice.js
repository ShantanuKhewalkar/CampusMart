import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
  theme: localStorage.getItem('theme') || 'light',
  sidebarOpen: false,
  mobileMenuOpen: false,
  chatSidebarOpen: true,
  notifications: [],
  modals: {
    login: false,
    register: false,
    productForm: false,
    imageViewer: false,
    confirmDelete: false,
    userProfile: false,
  },
  loading: {
    global: false,
    page: false,
    component: {},
  },
  toast: {
    show: false,
    message: '',
    type: 'info', // success, error, warning, info
    duration: 5000,
  },
  imageViewer: {
    images: [],
    currentIndex: 0,
  },
  confirmDialog: {
    show: false,
    title: '',
    message: '',
    onConfirm: null,
    onCancel: null,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'danger', // danger, warning, info
  },
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('theme', state.theme);
    },
    
    // Sidebar
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    
    // Mobile Menu
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    setMobileMenuOpen: (state, action) => {
      state.mobileMenuOpen = action.payload;
    },
    
    // Chat Sidebar
    toggleChatSidebar: (state) => {
      state.chatSidebarOpen = !state.chatSidebarOpen;
    },
    setChatSidebarOpen: (state, action) => {
      state.chatSidebarOpen = action.payload;
    },
    
    // Modals
    openModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = true;
      }
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(modal => {
        state.modals[modal] = false;
      });
    },
    
    // Loading
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    setPageLoading: (state, action) => {
      state.loading.page = action.payload;
    },
    setComponentLoading: (state, action) => {
      const { component, loading } = action.payload;
      state.loading.component[component] = loading;
    },
    clearComponentLoading: (state, action) => {
      const component = action.payload;
      delete state.loading.component[component];
    },
    
    // Toast
    showToast: (state, action) => {
      const { message, type = 'info', duration = 5000 } = action.payload;
      state.toast = {
        show: true,
        message,
        type,
        duration,
      };
    },
    hideToast: (state) => {
      state.toast.show = false;
    },
    
    // Notifications
    addNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        read: false,
        ...action.payload,
      };
      state.notifications.unshift(notification);
    },
    markNotificationAsRead: (state, action) => {
      const notificationId = action.payload;
      const notification = state.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
      }
    },
    markAllNotificationsAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
    },
    removeNotification: (state, action) => {
      const notificationId = action.payload;
      state.notifications = state.notifications.filter(n => n.id !== notificationId);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    
    // Image Viewer
    openImageViewer: (state, action) => {
      const { images, currentIndex = 0 } = action.payload;
      state.imageViewer = { images, currentIndex };
      state.modals.imageViewer = true;
    },
    setImageViewerIndex: (state, action) => {
      state.imageViewer.currentIndex = action.payload;
    },
    closeImageViewer: (state) => {
      state.modals.imageViewer = false;
      state.imageViewer = { images: [], currentIndex: 0 };
    },
    
    // Confirm Dialog
    showConfirmDialog: (state, action) => {
      const {
        title,
        message,
        onConfirm,
        onCancel,
        confirmText = 'Confirm',
        cancelText = 'Cancel',
        type = 'danger'
      } = action.payload;
      
      state.confirmDialog = {
        show: true,
        title,
        message,
        onConfirm,
        onCancel,
        confirmText,
        cancelText,
        type,
      };
    },
    hideConfirmDialog: (state) => {
      state.confirmDialog.show = false;
    },
    
    // Reset UI state
    resetUI: (state) => {
      return {
        ...initialState,
        theme: state.theme, // Preserve theme
      };
    },
  },
});

export const {
  // Theme
  toggleTheme,
  setTheme,
  
  // Sidebar
  toggleSidebar,
  setSidebarOpen,
  
  // Mobile Menu
  toggleMobileMenu,
  setMobileMenuOpen,
  
  // Chat Sidebar
  toggleChatSidebar,
  setChatSidebarOpen,
  
  // Modals
  openModal,
  closeModal,
  closeAllModals,
  
  // Loading
  setGlobalLoading,
  setPageLoading,
  setComponentLoading,
  clearComponentLoading,
  
  // Toast
  showToast,
  hideToast,
  
  // Notifications
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearNotifications,
  
  // Image Viewer
  openImageViewer,
  setImageViewerIndex,
  closeImageViewer,
  
  // Confirm Dialog
  showConfirmDialog,
  hideConfirmDialog,
  
  // Reset
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
