const express = require('express');
const {
  registerCollege,
  getColleges,
  getCollege,
  updateCollege,
  verifyCollege,
  getCollegeByEmailDomain,
  getNearbyColleges,
  addPartnerCollege,
  removePartnerCollege,
  getCollegeStats,
  deleteCollege
} = require('../controllers/collegeController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public routes
router.get('/', getColleges);
router.get('/nearby', getNearbyColleges);
router.get('/domain/:email', getCollegeByEmailDomain);
router.get('/:id', getCollege);
router.get('/:id/stats', getCollegeStats);
router.post('/register', upload.single('logo'), registerCollege);

// Protected routes (Admin only)
router.use(protect);
router.use(authorize('admin'));

router.put('/:id', upload.single('logo'), updateCollege);
router.put('/:id/verify', verifyCollege);
router.post('/:id/partners/:partnerId', addPartnerCollege);
router.delete('/:id/partners/:partnerId', removePartnerCollege);
router.delete('/:id', deleteCollege);

module.exports = router;
