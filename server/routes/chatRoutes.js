const express = require('express');
const { body } = require('express-validator');
const {
  getChats,
  getChat,
  createChat,
  sendMessage,
  editMessage,
  deleteMessage,
  markChatAsRead,
  getUnreadCount
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const { uploadSingle, validateFiles } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Validation rules
const createChatValidation = [
  body('productId')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('sellerId')
    .optional()
    .isMongoId()
    .withMessage('Invalid seller ID')
];

const sendMessageValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message content must be between 1 and 1000 characters'),
  body('messageType')
    .optional()
    .isIn(['text', 'image'])
    .withMessage('Invalid message type')
];

const editMessageValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message content must be between 1 and 1000 characters')
];

// All routes require authentication
router.use(protect);

// Chat routes
router.get('/', getChats);
router.get('/unread-count', getUnreadCount);
router.post('/', createChatValidation, createChat);
router.get('/:id', getChat);
router.put('/:id/read', markChatAsRead);

// Message routes
router.post('/:id/messages', 
  uploadSingle('image'), 
  validateFiles, 
  sendMessageValidation, 
  sendMessage
);

router.put('/:chatId/messages/:messageId', editMessageValidation, editMessage);
router.delete('/:chatId/messages/:messageId', deleteMessage);

module.exports = router;
