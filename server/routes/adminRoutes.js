const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getReportedProducts,
  handleProductReport,
  getSystemLogs,
  bulkUserOperations,
  exportData
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const handleProductReportValidation = [
  body('action')
    .isIn(['approve', 'remove', 'warn'])
    .withMessage('Action must be approve, remove, or warn'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Admin notes cannot exceed 500 characters')
];

const bulkUserOperationsValidation = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required and must not be empty'),
  body('userIds.*')
    .isMongoId()
    .withMessage('Invalid user ID format'),
  body('action')
    .isIn(['activate', 'deactivate', 'promote_to_seller'])
    .withMessage('Invalid action'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

// All routes require admin authentication
router.use(protect, authorize('admin'));

// Dashboard and statistics
router.get('/dashboard', getDashboardStats);
router.get('/logs', getSystemLogs);

// Reports management
router.get('/reports/products', getReportedProducts);
router.put('/reports/products/:id', handleProductReportValidation, handleProductReport);

// Bulk operations
router.post('/users/bulk', bulkUserOperationsValidation, bulkUserOperations);

// Data export
router.get('/export/:type', exportData);

module.exports = router;
