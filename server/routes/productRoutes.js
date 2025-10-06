const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleLike,
  getMyProducts,
  getCategories,
  createProductWithImage
} = require('../controllers/productController');
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware');
const { uploadMultiple, validateFiles } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Validation rules for camera upload
const cameraProductValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('originalPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be a positive number'),
  body('category')
    .isIn(['books', 'electronics', 'clothing', 'furniture', 'sports', 'stationery', 'accessories', 'others'])
    .withMessage('Invalid category'),
  body('condition')
    .isIn(['new', 'like-new', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition'),
  body('image')
    .notEmpty()
    .withMessage('Product image is required')
    .custom((value) => {
      // Basic validation for base64 image format
      if (!value.startsWith('data:image/')) {
        throw new Error('Invalid image format');
      }
      return true;
    })
];

const updateProductValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('originalPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be a positive number'),
  body('category')
    .optional()
    .isIn(['books', 'electronics', 'clothing', 'furniture', 'sports', 'stationery', 'accessories', 'others'])
    .withMessage('Invalid category'),
  body('condition')
    .optional()
    .isIn(['new', 'like-new', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition'),
  body('availability')
    .optional()
    .isIn(['available', 'sold', 'reserved'])
    .withMessage('Invalid availability status')
];

// Public routes
router.get('/categories', getCategories);
router.get('/', optionalAuth, getProducts);
router.get('/:id', optionalAuth, getProduct);

// Protected routes
router.use(protect); // All routes below require authentication

// Camera upload route
router.post('/add-with-image',
  protect,
  authorize('seller', 'admin'),
  cameraProductValidation,
  createProductWithImage
);

router.get('/user/my-products', authorize('seller', 'admin'), getMyProducts);

router.put('/:id', 
  authorize('seller', 'admin'), 
  uploadMultiple('images', 5), 
  validateFiles, 
  updateProductValidation, 
  updateProduct
);

router.delete('/:id', authorize('seller', 'admin'), deleteProduct);

// Buyer routes (all authenticated users can like)
router.post('/:id/like', toggleLike);

module.exports = router;
