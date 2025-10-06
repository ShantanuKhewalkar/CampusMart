const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  getUser,
  getUserProducts,
  getUserReviews,
  updateUserStatus,
  updateUserRole,
  getUserStats
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const updateUserStatusValidation = [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean value'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Admin notes cannot exceed 500 characters')
];

const updateUserRoleValidation = [
  body('role')
    .isIn(['buyer', 'seller', 'admin'])
    .withMessage('Invalid role. Must be buyer, seller, or admin')
];

// Public routes
router.get('/:id', getUser);
router.get('/:id/products', getUserProducts);
router.get('/:id/reviews', getUserReviews);

// Protected routes
router.use(protect);

// Admin only routes
router.get('/', authorize('admin'), getUsers);
router.get('/admin/stats', authorize('admin'), getUserStats);
router.put('/:id/status', authorize('admin'), updateUserStatusValidation, updateUserStatus);
router.put('/:id/role', authorize('admin'), updateUserRoleValidation, updateUserRole);

module.exports = router;
