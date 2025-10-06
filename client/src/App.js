import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';

// Import components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicRoute from './components/auth/PublicRoute';
import SimpleChatBot from './components/chatbot/SimpleChatBot';

// Import pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Marketplace from './pages/Marketplace';
import ProductDetails from './pages/ProductDetails';
import Profile from './pages/Profile';
import Chat from './pages/Chat';
import AdminDashboard from './pages/AdminDashboard';
import Colleges from './pages/Colleges';
import CollegeDetails from './pages/CollegeDetails';
import CollegeRegistrationPage from './pages/CollegeRegistrationPage';
import SellProduct from './pages/SellProduct';
import ProductDetailsPage from './pages/ProductDetailsPage';
import SellerDashboard from './pages/SellerDashboard';
import NotFound from './pages/NotFound';

// Import services
import { getProfile } from './store/slices/authSlice';
import { getUnreadCount } from './store/slices/chatSlice';

// Import styles
import './App.css';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, token, user, loading } = useSelector(state => state.auth);
  const { theme } = useSelector(state => state.ui);

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      // Check if user is authenticated
      if (token && !user) {
        try {
          await dispatch(getProfile()).unwrap();
        } catch (error) {
          console.error('Failed to get user profile:', error);
        }
      }
    };

    initializeApp();
  }, [dispatch, token, user]);

  // Initialize socket connection when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      // socketService.connect(user._id);
      dispatch(getUnreadCount());
    }
  }, [isAuthenticated, user, dispatch]);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Show loading spinner during initial authentication check
  if (loading && token && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className={`App min-h-screen bg-gray-50 dark:bg-gray-900 ${theme}`}>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              
              {/* Auth Routes (only accessible when not authenticated) */}
              <Route path="/login" element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } />
              <Route path="/register" element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              } />
              <Route path="/forgot-password" element={
                <PublicRoute>
                  <ForgotPassword />
                </PublicRoute>
              } />
              <Route path="/reset-password/:token" element={
                <PublicRoute>
                  <ResetPassword />
                </PublicRoute>
              } />

              {/* Protected Routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/chat" element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              } />
              <Route path="/chat/:chatId" element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              } />

              {/* Admin Dashboard */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* College Routes */}
              <Route path="/colleges" element={<Colleges />} />
              <Route path="/colleges/register" element={<CollegeRegistrationPage />} />
              <Route path="/colleges/:id" element={<CollegeDetails />} />

              {/* Sell Product Route */}
              <Route path="/sell" element={
                <ProtectedRoute>
                  <SellProduct />
                </ProtectedRoute>
              } />

              {/* Seller Dashboard */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <SellerDashboard />
                </ProtectedRoute>
              } />

              {/* Redirect old routes */}
              <Route path="/products" element={<Navigate to="/marketplace" replace />} />
              
              {/* 404 Page */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <Footer />
        </div>

        {/* AI ChatBot */}
        <SimpleChatBot />

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: theme === 'dark' ? '#374151' : '#ffffff',
              color: theme === 'dark' ? '#f9fafb' : '#111827',
              border: theme === 'dark' ? '1px solid #4b5563' : '1px solid #e5e7eb',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </Router>
    </div>
  );
}

export default App;
