const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
// Import models
const User = require('../models/User');
const Product = require('../models/Product');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const College = require('../models/College');
const connectDB = require('../config/database');
const seedColleges = require('./seedColleges');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('🍃 MongoDB Connected for seeding');
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@campusmart.com',
    password: 'Admin123!',
    role: 'admin',
    college: 'CampusMart University',
    department: 'Computer Science',
    year: 4,
    phone: '9876543210',
    isVerified: true,
    address: {
      hostel: 'Admin Block',
      room: 'A101',
      block: 'A'
    }
  },
  {
    name: 'John Seller',
    email: 'john.seller@college.edu',
    password: 'Seller123!',
    role: 'seller',
    college: 'Tech University',
    department: 'Computer Science',
    year: 3,
    phone: '9876543211',
    isVerified: true,
    address: {
      hostel: 'Boys Hostel 1',
      room: '201',
      block: 'B'
    }
  },
  {
    name: 'Jane Buyer',
    email: 'jane.buyer@college.edu',
    password: 'Buyer123!',
    role: 'buyer',
    college: 'Tech University',
    department: 'Electronics',
    year: 2,
    phone: '9876543212',
    isVerified: true,
    address: {
      hostel: 'Girls Hostel 1',
      room: '301',
      block: 'C'
    }
  },
  {
    name: 'Mike Student',
    email: 'mike.student@college.edu',
    password: 'Student123!',
    role: 'seller',
    college: 'Tech University',
    department: 'Mechanical',
    year: 4,
    phone: '9876543213',
    isVerified: true,
    address: {
      hostel: 'Boys Hostel 2',
      room: '105',
      block: 'D'
    }
  },
  {
    name: 'Sarah Wilson',
    email: 'sarah.wilson@college.edu',
    password: 'Sarah123!',
    role: 'buyer',
    college: 'Engineering College',
    department: 'Civil Engineering',
    year: 1,
    phone: '9876543214',
    isVerified: true,
    address: {
      hostel: 'Girls Hostel 2',
      room: '205',
      block: 'E'
    }
  }
];

const sampleProducts = [
  {
    title: 'Data Structures and Algorithms Textbook',
    description: 'Comprehensive textbook for DSA course. Excellent condition with minimal highlighting. Perfect for computer science students.',
    price: 450,
    originalPrice: 800,
    category: 'books',
    condition: 'good',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 1',
      block: 'B',
      meetingPoint: 'Library entrance'
    },
    tags: ['textbook', 'computer science', 'algorithms', 'programming'],
    images: [
      {
        public_id: 'sample_book_1',
        url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'
      }
    ]
  },
  {
    title: 'Gaming Laptop - ASUS ROG',
    description: 'High-performance gaming laptop with RTX 3060, 16GB RAM, 512GB SSD. Used for 1 year, excellent for gaming and programming.',
    price: 65000,
    originalPrice: 85000,
    category: 'electronics',
    condition: 'like-new',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 1',
      block: 'B',
      meetingPoint: 'Hostel common room'
    },
    tags: ['laptop', 'gaming', 'asus', 'programming', 'rtx'],
    images: [
      {
        public_id: 'sample_laptop_1',
        url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
      }
    ]
  },
  {
    title: 'College Hoodie - Large',
    description: 'Official college hoodie in excellent condition. Size Large, dark blue color. Perfect for campus wear.',
    price: 800,
    originalPrice: 1200,
    category: 'clothing',
    condition: 'good',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 2',
      block: 'D',
      meetingPoint: 'Canteen'
    },
    tags: ['hoodie', 'college', 'clothing', 'casual'],
    images: [
      {
        public_id: 'sample_hoodie_1',
        url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
      }
    ]
  },
  {
    title: 'Study Table with Chair',
    description: 'Wooden study table with matching chair. Perfect for hostel room. Good condition, minor scratches.',
    price: 2500,
    originalPrice: 4000,
    category: 'furniture',
    condition: 'good',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 2',
      block: 'D',
      meetingPoint: 'Hostel entrance'
    },
    tags: ['table', 'chair', 'study', 'furniture', 'wooden'],
    images: [
      {
        public_id: 'sample_table_1',
        url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
      }
    ]
  },
  {
    title: 'Scientific Calculator - Casio',
    description: 'Casio scientific calculator for engineering calculations. All functions working perfectly.',
    price: 800,
    originalPrice: 1500,
    category: 'stationery',
    condition: 'like-new',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 1',
      block: 'B',
      meetingPoint: 'Academic block'
    },
    tags: ['calculator', 'scientific', 'casio', 'engineering'],
    images: [
      {
        public_id: 'sample_calculator_1',
        url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400'
      }
    ]
  },
  {
    title: 'Wireless Headphones - Sony',
    description: 'Sony WH-CH720N wireless headphones with noise cancellation. Great for studying and music.',
    price: 4500,
    originalPrice: 7000,
    category: 'electronics',
    condition: 'good',
    location: {
      college: 'Tech University',
      hostel: 'Boys Hostel 1',
      block: 'B',
      meetingPoint: 'Library'
    },
    tags: ['headphones', 'wireless', 'sony', 'music', 'noise-cancellation'],
    images: [
      {
        public_id: 'sample_headphones_1',
        url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400'
      }
    ]
  }
];

const sampleReviews = [
  {
    title: 'Great seller, quick response',
    comment: 'John was very responsive and the laptop was exactly as described. Smooth transaction!',
    rating: 5,
    reviewType: 'seller',
    aspectRatings: {
      communication: 5,
      reliability: 5,
      productQuality: 5
    }
  },
  {
    title: 'Good condition book',
    comment: 'The textbook was in good condition as mentioned. Fair pricing too.',
    rating: 4,
    reviewType: 'seller',
    aspectRatings: {
      communication: 4,
      reliability: 4,
      productQuality: 4
    }
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Product.deleteMany({});
    await Chat.deleteMany({});
    await Message.deleteMany({});
    await Review.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`✅ Created user: ${user.name} (${user.role})`);
    }

    // Create products
    console.log('📦 Creating products...');
    const createdProducts = [];
    
    for (let i = 0; i < sampleProducts.length; i++) {
      const productData = sampleProducts[i];
      // Assign to sellers (skip admin and buyers)
      const sellers = createdUsers.filter(user => user.role === 'seller');
      const seller = sellers[i % sellers.length];
      
      const product = await Product.create({
        ...productData,
        seller: seller._id
      });
      
      createdProducts.push(product);
      console.log(`✅ Created product: ${product.title}`);
    }

    // Create some chats
    console.log('💬 Creating sample chats...');
    const buyers = createdUsers.filter(user => user.role === 'buyer');
    const sellers = createdUsers.filter(user => user.role === 'seller');
    
    if (buyers.length > 0 && sellers.length > 0 && createdProducts.length > 0) {
      // Create a chat between first buyer and first seller for first product
      const chat = await Chat.create({
        participants: [buyers[0]._id, sellers[0]._id],
        product: createdProducts[0]._id,
        readStatus: [
          { user: buyers[0]._id, lastReadAt: new Date() },
          { user: sellers[0]._id, lastReadAt: new Date() }
        ]
      });

      // Create some messages
      const messages = [
        {
          chat: chat._id,
          sender: buyers[0]._id,
          content: 'Hi! Is this textbook still available?',
          messageType: 'text'
        },
        {
          chat: chat._id,
          sender: sellers[0]._id,
          content: 'Yes, it is! Would you like to see it in person?',
          messageType: 'text'
        },
        {
          chat: chat._id,
          sender: buyers[0]._id,
          content: 'That would be great! When are you free?',
          messageType: 'text'
        }
      ];

      for (const messageData of messages) {
        await Message.create(messageData);
      }

      console.log('✅ Created sample chat with messages');
    }

    // Create some reviews
    console.log('⭐ Creating sample reviews...');
    if (buyers.length > 0 && sellers.length > 0 && createdProducts.length > 0) {
      for (let i = 0; i < Math.min(sampleReviews.length, sellers.length); i++) {
        const reviewData = sampleReviews[i];
        await Review.create({
          ...reviewData,
          reviewer: buyers[0]._id,
          reviewee: sellers[i]._id,
          product: createdProducts[i]._id
        });
        console.log(`✅ Created review for ${sellers[i].name}`);
      }
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Seeded data summary:');
    console.log(`👥 Users: ${createdUsers.length}`);
    console.log(`📦 Products: ${createdProducts.length}`);
    console.log(`💬 Chats: 1`);
    console.log(`📝 Messages: 3`);
    console.log(`⭐ Reviews: ${Math.min(sampleReviews.length, sellers.length)}`);
    
    console.log('\n🔑 Login credentials:');
    console.log('Admin: admin@campusmart.com / Admin123!');
    console.log('Seller: john.seller@college.edu / Seller123!');
    console.log('Buyer: jane.buyer@college.edu / Buyer123!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  connectDB().then(seedDatabase);
}

module.exports = { seedDatabase, sampleUsers, sampleProducts };
