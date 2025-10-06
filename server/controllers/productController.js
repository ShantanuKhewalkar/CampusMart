const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const User = require('../models/User');
const { uploadImage, uploadMultipleImages, deleteImage } = require('../config/cloudinary');
const { bufferToBase64 } = require('../middleware/uploadMiddleware');

// @desc    Get all products with filters and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      condition,
      minPrice,
      maxPrice,
      college,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      availability = 'available'
    } = req.query;

    // Build filter object
    const filter = {
      isActive: true,
      availability: availability
    };

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (condition) {
      filter.condition = condition;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (college) {
      filter['location.college'] = { $regex: college, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const products = await Product.find(filter)
      .populate('seller', 'name avatar college')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    // Get total count for pagination
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / Number(limit));

    // Add like status if user is authenticated
    let productsWithLikeStatus = products;
    if (req.user) {
      productsWithLikeStatus = products.map(product => ({
        ...product,
        isLiked: product.likes.some(like => like.user.toString() === req.user._id.toString()),
        likeCount: product.likes.length
      }));
    }

    res.status(200).json({
      success: true,
      data: {
        products: productsWithLikeStatus,
        pagination: {
          currentPage: Number(page),
          totalPages,
          totalProducts,
          hasNextPage: Number(page) < totalPages,
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id)
      .populate('seller', 'name avatar email phone college department year address')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (!product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product is no longer available'
      });
    }

    // Increment view count
    await Product.findByIdAndUpdate(id, { $inc: { views: 1 } });

    // Add like status if user is authenticated
    let productWithLikeStatus = {
      ...product,
      likeCount: product.likes.length
    };

    if (req.user) {
      productWithLikeStatus.isLiked = product.likes.some(
        like => like.user.toString() === req.user._id.toString()
      );
    }

    res.status(200).json({
      success: true,
      data: {
        product: productWithLikeStatus
      }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product'
    });
  }
};

// @desc    Create new product with camera-captured image
// @route   POST /api/products/add-with-image
// @access  Private (Seller only)
const createProductWithImage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      price,
      originalPrice,
      category,
      condition,
      brand,
      model,
      yearOfPurchase,
      warranty,
      negotiable,
      contactPreferences,
      deliveryOptions,
      location,
      tags,
      image // Base64 image data
    } = req.body;

    // Check if user is seller
    if (req.user.role !== 'seller' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only sellers can create products'
      });
    }

    // Validate image format
    if (!image || !image.startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        message: 'Valid product image is required'
      });
    }

    try {
      // Convert base64 to buffer and upload to Cloudinary
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');

      const uploadResult = await uploadImage(buffer, 'campusmart/products');

      const productImage = {
        public_id: uploadResult.public_id,
        url: uploadResult.url
      };

      // Parse location if it's a string
      let parsedLocation = location;
      if (typeof location === 'string') {
        try {
          parsedLocation = JSON.parse(location);
        } catch (parseError) {
          return res.status(400).json({
            success: false,
            message: 'Invalid location format'
          });
        }
      }

      // Parse tags if it's a string
      let parsedTags = tags;
      if (typeof tags === 'string') {
        try {
          parsedTags = JSON.parse(tags);
        } catch (parseError) {
          parsedTags = tags.split(',').map(tag => tag.trim());
        }
      }

      // Parse warranty if it's a string
      let parsedWarranty = warranty;
      if (typeof warranty === 'string') {
        try {
          parsedWarranty = JSON.parse(warranty);
        } catch (parseError) {
          parsedWarranty = {};
        }
      }

      // Parse contact preferences if it's a string
      let parsedContactPreferences = contactPreferences;
      if (typeof contactPreferences === 'string') {
        try {
          parsedContactPreferences = JSON.parse(contactPreferences);
        } catch (parseError) {
          parsedContactPreferences = { phone: true, chat: true, email: false };
        }
      }

      // Parse delivery options if it's a string
      let parsedDeliveryOptions = deliveryOptions;
      if (typeof deliveryOptions === 'string') {
        try {
          parsedDeliveryOptions = JSON.parse(deliveryOptions);
        } catch (parseError) {
          parsedDeliveryOptions = { pickup: true, delivery: false, meetup: true };
        }
      }

      // Create product
      const product = await Product.create({
        title,
        description,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        category,
        condition,
        brand: brand || '',
        model: model || '',
        yearOfPurchase: yearOfPurchase ? Number(yearOfPurchase) : undefined,
        warranty: parsedWarranty || {},
        negotiable: negotiable === 'true' || negotiable === true,
        contactPreferences: parsedContactPreferences || { phone: true, chat: true, email: false },
        deliveryOptions: parsedDeliveryOptions || { pickup: true, delivery: false, meetup: true },
        images: [productImage], // Single image for camera upload
        seller: req.user._id,
        location: {
          college: parsedLocation?.college || req.user.college,
          collegeName: parsedLocation?.collegeName || req.user.collegeName,
          hostel: parsedLocation?.hostel,
          block: parsedLocation?.block,
          room: parsedLocation?.room,
          meetingPoint: parsedLocation?.meetingPoint,
          city: parsedLocation?.city,
          state: parsedLocation?.state
        },
        tags: parsedTags || []
      });

      // Populate seller info
      await product.populate('seller', 'name avatar college');

      res.status(201).json({
        success: true,
        message: 'Product created successfully with camera image',
        data: {
          product
        }
      });
    } catch (uploadError) {
      console.error('Camera image upload error:', uploadError);
      return res.status(400).json({
        success: false,
        message: 'Failed to upload camera image'
      });
    }
  } catch (error) {
    console.error('Create product with image error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Owner or Admin)
const updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const {
      title,
      description,
      price,
      originalPrice,
      category,
      condition,
      availability,
      location,
      tags
    } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership
    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own products'
      });
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      try {
        // Delete old images
        if (product.images && product.images.length > 0) {
          const deletePromises = product.images.map(image => 
            deleteImage(image.public_id)
          );
          await Promise.all(deletePromises);
        }

        // Upload new images
        const base64Images = req.files.map(file => 
          bufferToBase64(file.buffer, file.mimetype)
        );

        const uploadResults = await uploadMultipleImages(base64Images, 'campusmart/products');
        
        product.images = uploadResults.map(result => ({
          public_id: result.public_id,
          url: result.url
        }));
      } catch (uploadError) {
        console.error('Image update error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to update product images'
        });
      }
    }

    // Update fields
    if (title) product.title = title;
    if (description) product.description = description;
    if (price) product.price = Number(price);
    if (originalPrice !== undefined) product.originalPrice = originalPrice ? Number(originalPrice) : undefined;
    if (category) product.category = category;
    if (condition) product.condition = condition;
    if (availability) product.availability = availability;
    
    if (location) {
      let parsedLocation = location;
      if (typeof location === 'string') {
        try {
          parsedLocation = JSON.parse(location);
        } catch (parseError) {
          return res.status(400).json({
            success: false,
            message: 'Invalid location format'
          });
        }
      }
      product.location = { ...product.location, ...parsedLocation };
    }

    if (tags) {
      let parsedTags = tags;
      if (typeof tags === 'string') {
        try {
          parsedTags = JSON.parse(tags);
        } catch (parseError) {
          parsedTags = tags.split(',').map(tag => tag.trim());
        }
      }
      product.tags = parsedTags;
    }

    await product.save();
    await product.populate('seller', 'name avatar college');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: {
        product
      }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Owner or Admin)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership
    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own products'
      });
    }

    // Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      try {
        const deletePromises = product.images.map(image => 
          deleteImage(image.public_id)
        );
        await Promise.all(deletePromises);
      } catch (deleteError) {
        console.error('Image deletion error:', deleteError);
        // Continue with product deletion even if image deletion fails
      }
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
};

// @desc    Toggle like on product
// @route   POST /api/products/:id/like
// @access  Private
const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const isLiked = product.toggleLike(req.user._id);
    await product.save();

    res.status(200).json({
      success: true,
      message: isLiked ? 'Product liked' : 'Product unliked',
      data: {
        isLiked,
        likeCount: product.likes.length
      }
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling like'
    });
  }
};

// @desc    Get user's products
// @route   GET /api/products/my-products
// @access  Private
const getMyProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      availability,
      category,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {
      seller: req.user._id,
      isActive: true
    };

    if (availability) {
      filter.availability = availability;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / Number(limit));

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: Number(page),
          totalPages,
          totalProducts,
          hasNextPage: Number(page) < totalPages,
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching your products'
    });
  }
};

// @desc    Get product categories with counts
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $match: {
          isActive: true,
          availability: 'available'
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        categories
      }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleLike,
  getMyProducts,
  getCategories,
  createProductWithImage
};
