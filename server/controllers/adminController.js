const { validationResult } = require('express-validator');
const User = require('../models/User');
const Product = require('../models/Product');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Order = require('../models/Order');
const Review = require('../models/Review');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get current date ranges
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // User statistics
    const userStats = await User.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          active: [{ $match: { isActive: true } }, { $count: 'count' }],
          newToday: [{ $match: { createdAt: { $gte: startOfToday } } }, { $count: 'count' }],
          newThisWeek: [{ $match: { createdAt: { $gte: startOfWeek } } }, { $count: 'count' }],
          newThisMonth: [{ $match: { createdAt: { $gte: startOfMonth } } }, { $count: 'count' }],
          byRole: [
            {
              $group: {
                _id: '$role',
                count: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]);

    // Product statistics
    const productStats = await Product.aggregate([
      {
        $facet: {
          total: [{ $match: { isActive: true } }, { $count: 'count' }],
          available: [{ $match: { isActive: true, availability: 'available' } }, { $count: 'count' }],
          sold: [{ $match: { isActive: true, availability: 'sold' } }, { $count: 'count' }],
          newToday: [{ $match: { createdAt: { $gte: startOfToday }, isActive: true } }, { $count: 'count' }],
          newThisWeek: [{ $match: { createdAt: { $gte: startOfWeek }, isActive: true } }, { $count: 'count' }],
          newThisMonth: [{ $match: { createdAt: { $gte: startOfMonth }, isActive: true } }, { $count: 'count' }],
          byCategory: [
            {
              $match: { isActive: true }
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
          ]
        }
      }
    ]);

    // Chat and message statistics
    const chatStats = await Chat.aggregate([
      {
        $facet: {
          totalChats: [{ $match: { isActive: true } }, { $count: 'count' }],
          activeToday: [{ $match: { lastActivity: { $gte: startOfToday } } }, { $count: 'count' }],
          newToday: [{ $match: { createdAt: { $gte: startOfToday } } }, { $count: 'count' }]
        }
      }
    ]);

    const messageStats = await Message.aggregate([
      {
        $facet: {
          totalMessages: [{ $match: { isDeleted: false } }, { $count: 'count' }],
          sentToday: [{ $match: { createdAt: { $gte: startOfToday }, isDeleted: false } }, { $count: 'count' }],
          sentThisWeek: [{ $match: { createdAt: { $gte: startOfWeek }, isDeleted: false } }, { $count: 'count' }]
        }
      }
    ]);

    // Revenue statistics (if orders exist)
    let orderStats = null;
    try {
      orderStats = await Order.aggregate([
        {
          $facet: {
            totalOrders: [{ $count: 'count' }],
            completedOrders: [{ $match: { status: 'completed' } }, { $count: 'count' }],
            totalRevenue: [
              { $match: { status: { $in: ['completed', 'delivered'] } } },
              { $group: { _id: null, total: { $sum: '$amount' } } }
            ],
            revenueToday: [
              { $match: { createdAt: { $gte: startOfToday }, status: { $in: ['completed', 'delivered'] } } },
              { $group: { _id: null, total: { $sum: '$amount' } } }
            ],
            revenueThisMonth: [
              { $match: { createdAt: { $gte: startOfMonth }, status: { $in: ['completed', 'delivered'] } } },
              { $group: { _id: null, total: { $sum: '$amount' } } }
            ]
          }
        }
      ]);
    } catch (error) {
      console.log('Order stats not available:', error.message);
    }

    // Recent activities
    const recentUsers = await User.find()
      .select('name email college role createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentProducts = await Product.find({ isActive: true })
      .populate('seller', 'name college')
      .select('title price category seller createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Top colleges by user count
    const topColleges = await User.aggregate([
      {
        $group: {
          _id: '$college',
          userCount: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
          }
        }
      },
      {
        $sort: { userCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Growth trends (last 7 days)
    const growthTrends = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          users: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: userStats[0].total[0]?.count || 0,
          active: userStats[0].active[0]?.count || 0,
          newToday: userStats[0].newToday[0]?.count || 0,
          newThisWeek: userStats[0].newThisWeek[0]?.count || 0,
          newThisMonth: userStats[0].newThisMonth[0]?.count || 0,
          byRole: userStats[0].byRole
        },
        products: {
          total: productStats[0].total[0]?.count || 0,
          available: productStats[0].available[0]?.count || 0,
          sold: productStats[0].sold[0]?.count || 0,
          newToday: productStats[0].newToday[0]?.count || 0,
          newThisWeek: productStats[0].newThisWeek[0]?.count || 0,
          newThisMonth: productStats[0].newThisMonth[0]?.count || 0,
          byCategory: productStats[0].byCategory
        },
        chats: {
          total: chatStats[0].totalChats[0]?.count || 0,
          activeToday: chatStats[0].activeToday[0]?.count || 0,
          newToday: chatStats[0].newToday[0]?.count || 0
        },
        messages: {
          total: messageStats[0].totalMessages[0]?.count || 0,
          sentToday: messageStats[0].sentToday[0]?.count || 0,
          sentThisWeek: messageStats[0].sentThisWeek[0]?.count || 0
        },
        orders: orderStats ? {
          total: orderStats[0].totalOrders[0]?.count || 0,
          completed: orderStats[0].completedOrders[0]?.count || 0,
          totalRevenue: orderStats[0].totalRevenue[0]?.total || 0,
          revenueToday: orderStats[0].revenueToday[0]?.total || 0,
          revenueThisMonth: orderStats[0].revenueThisMonth[0]?.total || 0
        } : null,
        recentActivities: {
          users: recentUsers,
          products: recentProducts
        },
        topColleges,
        growthTrends
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard statistics'
    });
  }
};

// @desc    Get reported products
// @route   GET /api/admin/reports/products
// @access  Private (Admin only)
const getReportedProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const reportedProducts = await Product.find({
      reportCount: { $gt: 0 },
      isActive: true
    })
    .populate('seller', 'name email college')
    .populate('reports.reporter', 'name email')
    .sort({ reportCount: -1, 'reports.reportedAt': -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

    const totalReported = await Product.countDocuments({
      reportCount: { $gt: 0 },
      isActive: true
    });

    res.status(200).json({
      success: true,
      data: {
        products: reportedProducts,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(totalReported / Number(limit)),
          totalReported,
          hasNextPage: Number(page) < Math.ceil(totalReported / Number(limit)),
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get reported products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reported products'
    });
  }
};

// @desc    Handle product report
// @route   PUT /api/admin/reports/products/:id
// @access  Private (Admin only)
const handleProductReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, adminNotes } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    switch (action) {
      case 'approve':
        // Clear reports and keep product active
        product.reports = [];
        product.reportCount = 0;
        break;
      
      case 'remove':
        // Deactivate product
        product.isActive = false;
        break;
      
      case 'warn':
        // Keep product but add admin notes
        // Reports remain for tracking
        break;
      
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action. Must be approve, remove, or warn'
        });
    }

    if (adminNotes) {
      product.adminNotes = adminNotes;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: `Product report ${action}d successfully`,
      data: { product }
    });
  } catch (error) {
    console.error('Handle product report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while handling product report'
    });
  }
};

// @desc    Get system logs (simplified)
// @route   GET /api/admin/logs
// @access  Private (Admin only)
const getSystemLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, type = 'all' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // This is a simplified log system
    // In production, you'd use proper logging services
    const logs = [];

    // Recent user registrations
    if (type === 'all' || type === 'users') {
      const recentUsers = await User.find()
        .select('name email college role createdAt')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

      recentUsers.forEach(user => {
        logs.push({
          type: 'user_registration',
          message: `New user registered: ${user.name} (${user.email})`,
          timestamp: user.createdAt,
          data: user
        });
      });
    }

    // Recent product creations
    if (type === 'all' || type === 'products') {
      const recentProducts = await Product.find({ isActive: true })
        .populate('seller', 'name email')
        .select('title seller createdAt')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

      recentProducts.forEach(product => {
        logs.push({
          type: 'product_creation',
          message: `New product created: ${product.title} by ${product.seller.name}`,
          timestamp: product.createdAt,
          data: product
        });
      });
    }

    // Sort logs by timestamp
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Apply pagination
    const paginatedLogs = logs.slice(skip, skip + Number(limit));

    res.status(200).json({
      success: true,
      data: {
        logs: paginatedLogs,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(logs.length / Number(limit)),
          totalLogs: logs.length,
          hasNextPage: Number(page) < Math.ceil(logs.length / Number(limit)),
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching system logs'
    });
  }
};

// @desc    Bulk user operations
// @route   POST /api/admin/users/bulk
// @access  Private (Admin only)
const bulkUserOperations = async (req, res) => {
  try {
    const { userIds, action, reason } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User IDs array is required'
      });
    }

    let updateData = {};
    let message = '';

    switch (action) {
      case 'activate':
        updateData = { isActive: true };
        message = 'Users activated successfully';
        break;
      
      case 'deactivate':
        updateData = { isActive: false };
        message = 'Users deactivated successfully';
        break;
      
      case 'promote_to_seller':
        updateData = { role: 'seller' };
        message = 'Users promoted to seller successfully';
        break;
      
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    if (reason) {
      updateData.adminNotes = reason;
    }

    // Prevent admin from deactivating themselves
    if (action === 'deactivate' && userIds.includes(req.user._id.toString())) {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate your own account'
      });
    }

    const result = await User.updateMany(
      { _id: { $in: userIds } },
      updateData,
      { validateBeforeSave: false }
    );

    res.status(200).json({
      success: true,
      message,
      data: {
        modifiedCount: result.modifiedCount,
        matchedCount: result.matchedCount
      }
    });
  } catch (error) {
    console.error('Bulk user operations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while performing bulk operations'
    });
  }
};

// @desc    Export data
// @route   GET /api/admin/export/:type
// @access  Private (Admin only)
const exportData = async (req, res) => {
  try {
    const { type } = req.params;
    const { format = 'json' } = req.query;

    let data = [];
    let filename = '';

    switch (type) {
      case 'users':
        data = await User.find()
          .select('-password -resetPasswordToken -resetPasswordExpire')
          .lean();
        filename = `users_export_${Date.now()}`;
        break;
      
      case 'products':
        data = await Product.find({ isActive: true })
          .populate('seller', 'name email college')
          .lean();
        filename = `products_export_${Date.now()}`;
        break;
      
      case 'chats':
        data = await Chat.find({ isActive: true })
          .populate('participants', 'name email')
          .populate('product', 'title')
          .lean();
        filename = `chats_export_${Date.now()}`;
        break;
      
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }

    if (format === 'csv') {
      // For CSV export, you'd typically use a library like 'csv-writer'
      // For now, we'll return JSON with a note
      res.status(200).json({
        success: true,
        message: 'CSV export not implemented yet. Use JSON format.',
        data
      });
    } else {
      res.status(200).json({
        success: true,
        filename,
        data
      });
    }
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting data'
    });
  }
};

module.exports = {
  getDashboardStats,
  getReportedProducts,
  handleProductReport,
  getSystemLogs,
  bulkUserOperations,
  exportData
};
