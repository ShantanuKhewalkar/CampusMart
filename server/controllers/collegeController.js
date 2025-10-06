const College = require('../models/College');
const User = require('../models/User');
const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// @desc    Register a new college
// @route   POST /api/colleges/register
// @access  Public (but requires admin approval)
const registerCollege = catchAsync(async (req, res, next) => {
  const {
    name,
    shortName,
    type,
    description,
    establishedYear
  } = req.body;

  // Parse JSON strings from FormData
  let address, contact, emailDomains;
  try {
    address = req.body.address ? JSON.parse(req.body.address) : {};
    contact = req.body.contact ? JSON.parse(req.body.contact) : {};
    emailDomains = req.body.emailDomains ? JSON.parse(req.body.emailDomains) : [];
  } catch (error) {
    return next(new AppError('Invalid JSON data in request', 400));
  }

  // Check if college already exists
  const existingCollege = await College.findOne({
    $or: [
      { shortName: shortName?.toLowerCase() },
      { 'contact.email': contact?.email }
    ]
  });

  if (existingCollege) {
    return next(new AppError('College with this name or email already exists', 400));
  }

  // Handle logo upload if provided
  let logoData = {};
  if (req.file) {
    try {
      // Convert buffer to base64 for cloudinary upload
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      
      const result = await cloudinary.uploader.upload(dataURI, {
        folder: 'colleges/logos',
        width: 200,
        height: 200,
        crop: 'fill'
      });
      logoData = {
        public_id: result.public_id,
        url: result.secure_url
      };
    } catch (error) {
      console.error('Logo upload error:', error);
      return next(new AppError('Error uploading logo', 500));
    }
  }

  // Create college
  const college = await College.create({
    name,
    shortName: shortName?.toLowerCase(),
    type,
    address,
    contact,
    emailDomains: Array.isArray(emailDomains) ? emailDomains : [emailDomains],
    logo: logoData,
    description,
    establishedYear,
    isActive: true,
    isVerified: false // Requires admin approval
  });

  res.status(201).json({
    success: true,
    message: 'College registered successfully. Awaiting admin verification.',
    data: {
      college: {
        id: college._id,
        name: college.name,
        shortName: college.shortName,
        type: college.type,
        isVerified: college.isVerified
      }
    }
  });
});

// @desc    Get all colleges
// @route   GET /api/colleges
// @access  Public
const getColleges = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 20,
    search,
    city,
    state,
    type,
    verified = 'true'
  } = req.query;

  // Build query
  const query = {};
  
  if (verified === 'true') {
    query.isVerified = true;
    query.isActive = true;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { shortName: { $regex: search, $options: 'i' } }
    ];
  }

  if (city) {
    query['address.city'] = { $regex: city, $options: 'i' };
  }

  if (state) {
    query['address.state'] = { $regex: state, $options: 'i' };
  }

  if (type) {
    query.type = type;
  }

  // Execute query with pagination
  const colleges = await College.find(query)
    .select('name shortName type address.city address.state logo description establishedYear statistics')
    .sort({ name: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const totalColleges = await College.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      colleges,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalColleges / limit),
        totalColleges,
        hasNextPage: page < Math.ceil(totalColleges / limit),
        hasPrevPage: page > 1
      }
    }
  });
});

// @desc    Get single college
// @route   GET /api/colleges/:id
// @access  Public
const getCollege = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id)
    .populate('tradingSettings.partnerColleges', 'name shortName address.city address.state');

  if (!college) {
    return next(new AppError('College not found', 404));
  }

  res.status(200).json({
    success: true,
    data: { college }
  });
});

// @desc    Update college (Admin only)
// @route   PUT /api/colleges/:id
// @access  Private/Admin
const updateCollege = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id);

  if (!college) {
    return next(new AppError('College not found', 404));
  }

  // Handle logo update
  if (req.file) {
    // Delete old logo if exists
    if (college.logo.public_id) {
      await cloudinary.uploader.destroy(college.logo.public_id);
    }

    // Upload new logo
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'colleges/logos',
      width: 200,
      height: 200,
      crop: 'fill'
    });

    req.body.logo = {
      public_id: result.public_id,
      url: result.secure_url
    };
  }

  const updatedCollege = await College.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: { college: updatedCollege }
  });
});

// @desc    Verify college (Admin only)
// @route   PUT /api/colleges/:id/verify
// @access  Private/Admin
const verifyCollege = catchAsync(async (req, res, next) => {
  const college = await College.findByIdAndUpdate(
    req.params.id,
    { isVerified: true },
    { new: true }
  );

  if (!college) {
    return next(new AppError('College not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'College verified successfully',
    data: { college }
  });
});

// @desc    Get colleges by email domain
// @route   GET /api/colleges/domain/:email
// @access  Public
const getCollegeByEmailDomain = catchAsync(async (req, res, next) => {
  const { email } = req.params;
  
  const college = await College.findByEmailDomain(email);

  if (!college) {
    return next(new AppError('No college found for this email domain', 404));
  }

  res.status(200).json({
    success: true,
    data: { college }
  });
});

// @desc    Get nearby colleges
// @route   GET /api/colleges/nearby
// @access  Public
const getNearbyColleges = catchAsync(async (req, res, next) => {
  const { city, state, maxDistance = 50 } = req.query;

  if (!city || !state) {
    return next(new AppError('City and state are required', 400));
  }

  const colleges = await College.findNearbyColleges(city, state, maxDistance);

  res.status(200).json({
    success: true,
    data: { colleges }
  });
});

// @desc    Add partner college
// @route   POST /api/colleges/:id/partners/:partnerId
// @access  Private/Admin
const addPartnerCollege = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id);
  const partnerCollege = await College.findById(req.params.partnerId);

  if (!college || !partnerCollege) {
    return next(new AppError('College not found', 404));
  }

  // Add partnership both ways
  college.addPartnerCollege(partnerCollege._id);
  partnerCollege.addPartnerCollege(college._id);

  await college.save();
  await partnerCollege.save();

  res.status(200).json({
    success: true,
    message: 'Partnership established successfully'
  });
});

// @desc    Remove partner college
// @route   DELETE /api/colleges/:id/partners/:partnerId
// @access  Private/Admin
const removePartnerCollege = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id);
  const partnerCollege = await College.findById(req.params.partnerId);

  if (!college || !partnerCollege) {
    return next(new AppError('College not found', 404));
  }

  // Remove partnership both ways
  college.removePartnerCollege(partnerCollege._id);
  partnerCollege.removePartnerCollege(college._id);

  await college.save();
  await partnerCollege.save();

  res.status(200).json({
    success: true,
    message: 'Partnership removed successfully'
  });
});

// @desc    Get college statistics
// @route   GET /api/colleges/:id/stats
// @access  Public
const getCollegeStats = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id);

  if (!college) {
    return next(new AppError('College not found', 404));
  }

  // Get real-time statistics
  const [totalStudents, totalProducts, recentProducts] = await Promise.all([
    User.countDocuments({ college: college._id, isActive: true }),
    Product.countDocuments({ 'seller.college': college._id }),
    Product.find({ 'seller.college': college._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('seller', 'name avatar')
  ]);

  // Update college statistics
  college.statistics.totalStudents = totalStudents;
  college.statistics.totalProducts = totalProducts;
  await college.save();

  res.status(200).json({
    success: true,
    data: {
      statistics: {
        totalStudents,
        totalProducts,
        totalTransactions: college.statistics.totalTransactions,
        joinedAt: college.statistics.joinedAt
      },
      recentProducts
    }
  });
});

// @desc    Delete college (Admin only)
// @route   DELETE /api/colleges/:id
// @access  Private/Admin
const deleteCollege = catchAsync(async (req, res, next) => {
  const college = await College.findById(req.params.id);

  if (!college) {
    return next(new AppError('College not found', 404));
  }

  // Delete logo from cloudinary
  if (college.logo.public_id) {
    await cloudinary.uploader.destroy(college.logo.public_id);
  }

  await college.deleteOne();

  res.status(200).json({
    success: true,
    message: 'College deleted successfully'
  });
});

module.exports = {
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
};
