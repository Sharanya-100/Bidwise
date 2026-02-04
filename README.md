# 🎯 Bid-Wise - Real-Time Auction Platform

A modern, production-ready online auction platform with real-time bidding capabilities built with Next.js, Node.js, Express, MongoDB, and Socket.io.

## ✨ Features

### Core Functionality

- **User Authentication & Authorization**

  - JWT-based secure authentication
  - Bcrypt password hashing
  - User registration, login, and profile management
  - Password change functionality
  - Protected routes with middleware

- **Product Management**

  - CRUD operations for products
  - Image upload with Multer (up to 5 images per product)
  - Product categories and conditions
  - User-specific product dashboard

- **Auction System**

  - Create and manage auctions
  - Multiple auction statuses (pending, active, completed, cancelled)
  - Auction scheduling with start and end times
  - Auto-update auction status based on time
  - Featured auctions support
  - Reserve price functionality
  - View tracking

- **Real-Time Bidding** 🚀

  - Live bid placement using Socket.io
  - Instant bid updates across all connected clients
  - Real-time auction state synchronization
  - Bid validation (minimum increment, outbid checking)
  - Bid status tracking (active, outbid, won, lost)
  - Real-time notifications for outbid and won auctions

- **User Dashboard**

  - View all user's products
  - Track created auctions
  - Monitor placed bids
  - See won auctions
  - Activity summaries and statistics

- **Responsive UI**
  - Mobile-friendly design
  - Modern UI with Tailwind CSS and shadcn/ui
  - Clean and intuitive interface

## 🛠️ Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js v4.18.2** - Web framework
- **MongoDB + Mongoose v8.0.0** - Database
- **Socket.io v4.7.2** - Real-time bidding
- **JWT (jsonwebtoken v9.0.2)** - Authentication
- **bcryptjs v2.4.3** - Password hashing
- **Multer v1.4.5** - File uploads
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Frontend

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Socket.io-client** - Real-time client
- **Axios** - HTTP client
- **React Hook Form** - Form management
- **Zod** - Schema validation

## 📁 Project Structure

```
Bidwise/
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   ├── multer.js             # File upload configuration
│   │   └── socket.js             # Socket.io setup
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── productController.js  # Product CRUD
│   │   ├── auctionController.js  # Auction management
│   │   ├── bidController.js      # Bidding logic
│   │   └── dashboardController.js # Dashboard data
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   ├── error.js              # Error handling
│   │   └── validator.js          # Request validation
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Product.js            # Product schema
│   │   ├── Auction.js            # Auction schema
│   │   └── Bid.js                # Bid schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── auctionRoutes.js
│   │   ├── bidRoutes.js
│   │   └── dashboardRoutes.js
│   ├── utils/
│   │   ├── token.js              # JWT utilities
│   │   └── auctionScheduler.js   # Auction status updates
│   ├── uploads/                  # Uploaded images
│   ├── .env                      # Environment variables
│   ├── .gitignore
│   ├── package.json
│   └── server.js                 # Entry point
│
└── frontend/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── (dashboard)/
    │   │   └── dashboard/page.tsx
    │   ├── auctions/
    │   │   ├── page.tsx          # Browse auctions
    │   │   └── [id]/page.tsx     # Auction details
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx              # Homepage
    ├── components/
    │   └── ui/                   # shadcn/ui components
    ├── contexts/
    │   └── AuthContext.tsx       # Authentication context
    ├── hooks/
    │   └── use-toast.ts          # Toast notifications
    ├── lib/
    │   ├── api.ts                # API client
    │   ├── socket.ts             # Socket.io client
    │   └── utils.ts              # Utility functions
    ├── .env.local
    ├── next.config.js
    ├── package.json
    ├── tailwind.config.js
    └── tsconfig.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**

   ```bash
   cd backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/bidwise
   JWT_SECRET=your_jwt_secret_key_change_in_production
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   Make sure MongoDB is running locally or update `MONGODB_URI` with your Atlas connection string.

5. **Start the server**

   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**

   ```bash
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env.local` file:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The app will start on `http://localhost:3000`

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)
- `PUT /api/auth/change-password` - Change password (protected)

### Products

- `POST /api/products` - Create product (protected)
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `PUT /api/products/:id` - Update product (protected)
- `DELETE /api/products/:id` - Delete product (protected)
- `GET /api/products/my/products` - Get user's products (protected)

### Auctions

- `POST /api/auctions` - Create auction (protected)
- `GET /api/auctions` - Get all auctions
- `GET /api/auctions/featured` - Get featured auctions
- `GET /api/auctions/:id` - Get single auction
- `PUT /api/auctions/:id` - Update auction (protected)
- `PUT /api/auctions/:id/cancel` - Cancel auction (protected)
- `DELETE /api/auctions/:id` - Delete auction (protected)
- `GET /api/auctions/my/auctions` - Get user's auctions (protected)

### Bids

- `POST /api/bids` - Place bid (protected)
- `GET /api/bids/my/bids` - Get user's bids (protected)
- `GET /api/bids/my/won` - Get won auctions (protected)
- `GET /api/bids/auction/:auctionId` - Get auction bids
- `GET /api/bids/auction/:auctionId/highest` - Get highest bid
- `GET /api/bids/auction/:auctionId/check` - Check user bid (protected)

### Dashboard

- `GET /api/dashboard` - Get dashboard data (protected)
- `GET /api/dashboard/activity` - Get activity summary (protected)
- `GET /api/dashboard/products/stats` - Get product stats (protected)
- `GET /api/dashboard/auctions/stats` - Get auction stats (protected)

## 🔌 Socket.io Events

### Client → Server

- `join-auction` - Join auction room for real-time updates
- `leave-auction` - Leave auction room
- `bid-placed` - Notify server of new bid

### Server → Client

- `new-bid` - New bid placed in auction
- `auction-state` - Current auction state
- `auction-status-changed` - Auction status updated
- `outbid-notification` - User has been outbid
- `auction-won` - User won auction

## 🎨 Features Breakdown

### Real-Time Bidding Flow

1. User joins auction page
2. Socket.io connects and joins auction room
3. User places bid through API
4. Server validates and saves bid
5. Server emits `bid-placed` event
6. All connected clients receive `new-bid` event
7. UI updates instantly with new bid
8. Previous highest bidder receives `outbid-notification`

### Auction Status Management

- **Pending**: Auction created but not started yet
- **Active**: Auction is live and accepting bids
- **Completed**: Auction ended, winner determined
- **Cancelled**: Auction cancelled by seller

Status updates automatically based on start/end times via:

- Background scheduler (every minute)
- Manual check on auction access
- Real-time socket events

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt (salt rounds: 10)
- Protected API routes with auth middleware
- Input validation on all endpoints
- File upload restrictions (images only, 5MB max)
- CORS configuration
- XSS and injection protection

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly UI elements
- Optimized images and assets

## 🐛 Error Handling

- Global error handler middleware
- Custom error messages
- Proper HTTP status codes
- Validation error responses
- Socket.io error handling

## 🚀 Deployment

### Backend (Production)

1. Set `NODE_ENV=production`
2. Use a process manager (PM2 recommended)
3. Set up MongoDB Atlas for database
4. Configure proper JWT secret
5. Set up reverse proxy (Nginx)
6. Enable HTTPS

### Frontend (Production)

1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Update environment variables for production API URL
4. Configure custom domain

## 📝 Environment Variables

### Backend (.env)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/bidwise
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Built with ❤️ for the auction community

---

## 🎯 Future Enhancements

- Email notifications for auction events
- SMS alerts for outbid/won auctions
- Payment gateway integration
- Auction categories and advanced filters
- Watchlist functionality
- Bid history charts
- Admin panel
- Auto-bidding feature
- Seller ratings and reviews
- Auction chat room

---

**Need help?** Open an issue or reach out to the community!

Happy Bidding! 🎉
