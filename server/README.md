# CampusMart Server

Backend server for CampusMart - A campus marketplace application built with Node.js, Express, MongoDB, and Socket.IO.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (Buyer, Seller, Admin)
- **Product Management**: CRUD operations for products with image upload via Cloudinary
- **Real-time Chat**: WebSocket-powered messaging system between buyers and sellers
- **User Management**: Profile management, user roles, and admin controls
- **Admin Dashboard**: Comprehensive admin panel with statistics and user management
- **File Upload**: Image upload handling with Cloudinary integration
- **Security**: Helmet, rate limiting, input validation, and secure password hashing

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time Communication**: Socket.IO
- **File Storage**: Cloudinary
- **Security**: Helmet, bcryptjs, express-rate-limit
- **Validation**: express-validator
- **Environment**: dotenv

## Project Structure

```
server/
├── config/
│   ├── db.js              # Database connection
│   └── cloudinary.js      # Cloudinary configuration
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── productController.js # Product management
│   ├── userController.js  # User management
│   ├── chatController.js  # Chat functionality
│   └── adminController.js # Admin operations
├── middleware/
│   ├── authMiddleware.js  # JWT authentication
│   └── uploadMiddleware.js # File upload handling
├── models/
│   ├── User.js           # User schema
│   ├── Product.js        # Product schema
│   ├── Chat.js           # Chat schema
│   ├── Message.js        # Message schema
│   ├── Order.js          # Order schema
│   └── Review.js         # Review schema
├── routes/
│   ├── authRoutes.js     # Authentication routes
│   ├── productRoutes.js  # Product routes
│   ├── userRoutes.js     # User routes
│   ├── chatRoutes.js     # Chat routes
│   └── adminRoutes.js    # Admin routes
├── socket/
│   └── socket.js         # Socket.IO configuration
├── utils/
│   └── seed.js           # Database seeding script
├── .env                  # Environment variables
├── .gitignore           # Git ignore file
├── package.json         # Dependencies and scripts
├── README.md            # This file
└── server.js            # Main server file
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd campusmart/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the server directory with the following variables:
   ```env
   # Database Configuration
   DB_URI=mongodb://localhost:27017/campusmart

   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_secure

   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret

   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # CORS Configuration
   CLIENT_URL=http://localhost:3000
   ```

4. **Database Setup**
   
   Make sure MongoDB is running on your system. You can install MongoDB locally or use MongoDB Atlas.

5. **Cloudinary Setup**
   
   - Create a free account at [Cloudinary](https://cloudinary.com/)
   - Get your cloud name, API key, and API secret from the dashboard
   - Add them to your `.env` file

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Seed Database
```bash
npm run seed
```

The server will start on `http://localhost:5000` (or the port specified in your `.env` file).

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Forgot password
- `PUT /api/auth/reset-password/:token` - Reset password

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Seller only)
- `PUT /api/products/:id` - Update product (Owner/Admin)
- `DELETE /api/products/:id` - Delete product (Owner/Admin)
- `POST /api/products/:id/like` - Toggle product like
- `GET /api/products/user/my-products` - Get user's products
- `GET /api/products/categories` - Get product categories

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user profile
- `GET /api/users/:id/products` - Get user's products
- `GET /api/users/:id/reviews` - Get user's reviews
- `PUT /api/users/:id/status` - Update user status (Admin only)
- `PUT /api/users/:id/role` - Update user role (Admin only)

### Chat
- `GET /api/chats` - Get user's chats
- `GET /api/chats/:id` - Get chat messages
- `POST /api/chats` - Create new chat
- `POST /api/chats/:id/messages` - Send message
- `PUT /api/chats/:id/read` - Mark chat as read
- `GET /api/chats/unread-count` - Get unread message count

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/reports/products` - Get reported products
- `PUT /api/admin/reports/products/:id` - Handle product report
- `GET /api/admin/logs` - Get system logs
- `POST /api/admin/users/bulk` - Bulk user operations
- `GET /api/admin/export/:type` - Export data

## WebSocket Events

### Client to Server
- `chat:join` - Join a chat room
- `chat:leave` - Leave a chat room
- `message:send` - Send a message
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `message:read` - Mark message as read
- `chat:create` - Create new chat

### Server to Client
- `connected` - Connection established
- `chat:joined` - Successfully joined chat
- `message:new` - New message received
- `typing:start` - User started typing
- `typing:stop` - User stopped typing
- `users:online` - Online users list
- `error` - Error occurred

## Database Models

### User
- Authentication and profile information
- Role-based access (buyer, seller, admin)
- College and contact details

### Product
- Product information and images
- Category, condition, and pricing
- Location and availability status
- Like system and reporting

### Chat
- Conversation between buyer and seller
- Read status tracking
- Product association

### Message
- Chat messages with timestamps
- Support for text and image messages
- Edit and delete functionality

### Order (Optional)
- Order management and tracking
- Payment integration ready
- Status updates and timeline

### Review (Optional)
- User and product reviews
- Rating system with aspects
- Helpful votes and reporting

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: express-validator for request validation
- **CORS Protection**: Configurable cross-origin requests
- **Helmet**: Security headers
- **File Upload Security**: File type and size validation

## Default Users (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campusmart.com | Admin123! |
| Seller | john.seller@college.edu | Seller123! |
| Buyer | jane.buyer@college.edu | Buyer123! |

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| DB_URI | MongoDB connection string | Yes |
| JWT_SECRET | JWT signing secret | Yes |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name | Yes |
| CLOUDINARY_API_KEY | Cloudinary API key | Yes |
| CLOUDINARY_API_SECRET | Cloudinary API secret | Yes |
| PORT | Server port | No (default: 5000) |
| NODE_ENV | Environment mode | No (default: development) |
| CLIENT_URL | Frontend URL for CORS | No (default: http://localhost:3000) |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email support@campusmart.com or create an issue in the repository.
