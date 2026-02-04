# Bid-Wise Project Structure

```
Bidwise/
├── backend/                          # Node.js + Express Backend
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── multer.js                # File upload config
│   │   └── socket.js                # Socket.io setup
│   ├── controllers/
│   │   ├── authController.js        # Authentication logic
│   │   ├── productController.js     # Product CRUD
│   │   ├── auctionController.js     # Auction management
│   │   ├── bidController.js         # Bidding logic
│   │   └── dashboardController.js   # Dashboard data
│   ├── middleware/
│   │   ├── auth.js                  # JWT auth middleware
│   │   ├── error.js                 # Error handling
│   │   └── validator.js             # Input validation
│   ├── models/
│   │   ├── User.js                  # User schema
│   │   ├── Product.js               # Product schema
│   │   ├── Auction.js               # Auction schema
│   │   └── Bid.js                   # Bid schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── auctionRoutes.js
│   │   ├── bidRoutes.js
│   │   └── dashboardRoutes.js
│   ├── utils/
│   │   ├── token.js                 # JWT utilities
│   │   └── auctionScheduler.js      # Auto status updates
│   ├── uploads/                     # Product images
│   ├── .env                         # Environment variables
│   ├── .gitignore
│   ├── package.json
│   └── server.js                    # Main entry point
│
├── frontend/                         # Next.js Frontend
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx            # Login page
│   │   ├── register/
│   │   │   └── page.tsx            # Registration page
│   │   ├── dashboard/
│   │   │   └── page.tsx            # User dashboard
│   │   ├── globals.css             # Global styles
│   │   ├── layout.tsx              # Root layout
│   │   └── page.tsx                # Homepage
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   ├── Navbar.tsx              # Navigation bar
│   │   └── ProtectedRoute.tsx     # Auth guard
│   ├── contexts/
│   │   └── AuthContext.tsx         # Auth state management
│   ├── hooks/
│   │   └── use-toast.ts            # Toast notifications
│   ├── lib/
│   │   ├── api.ts                  # Axios API client
│   │   ├── socket.ts               # Socket.io client
│   │   └── utils.ts                # Utility functions
│   ├── .env.local                  # Environment variables
│   ├── .eslintrc.json
│   ├── .gitignore
│   ├── next.config.js
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── README.md                         # Main documentation
├── GETTING_STARTED.md               # Quick start guide
├── PROJECT_STRUCTURE.md             # This file
├── setup.ps1                        # Windows setup script
└── package.json                     # Root package.json

Total Files: 60+
Total Lines of Code: 5000+
```

## Key Technologies

### Backend Stack

- **Node.js & Express.js** - Server framework
- **MongoDB & Mongoose** - Database
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Express Validator** - Input validation

### Frontend Stack

- **Next.js 14** - React framework (App Router)
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Socket.io-client** - Real-time client
- **Axios** - HTTP requests
- **React Hook Form** - Form handling
- **Zod** - Schema validation

## Features Implementation

### ✅ Completed Features

1. **User Authentication**

   - Registration with validation
   - Login with JWT
   - Password hashing
   - Protected routes
   - Profile management

2. **Product Management**

   - Create products with images
   - Update product details
   - Delete products
   - View product listings
   - User-specific products

3. **Auction System**

   - Create auctions
   - Schedule start/end times
   - Multiple status types
   - Auto status updates
   - Featured auctions
   - View tracking

4. **Real-Time Bidding**

   - Place bids instantly
   - Live bid updates
   - Validation rules
   - Bid status tracking
   - Socket.io integration
   - Outbid notifications

5. **Dashboard**

   - Activity overview
   - Statistics
   - Recent items
   - Earnings tracking
   - Won auctions

6. **Responsive UI**
   - Mobile-friendly
   - Clean design
   - Toast notifications
   - Loading states
   - Error handling

## API Endpoints Summary

### Authentication (`/api/auth`)

- POST `/register` - Create account
- POST `/login` - User login
- GET `/me` - Get current user
- PUT `/profile` - Update profile
- PUT `/change-password` - Change password

### Products (`/api/products`)

- POST `/` - Create product
- GET `/` - List products
- GET `/:id` - Get product
- PUT `/:id` - Update product
- DELETE `/:id` - Delete product
- GET `/my/products` - User's products

### Auctions (`/api/auctions`)

- POST `/` - Create auction
- GET `/` - List auctions
- GET `/featured` - Featured auctions
- GET `/:id` - Get auction
- PUT `/:id` - Update auction
- PUT `/:id/cancel` - Cancel auction
- DELETE `/:id` - Delete auction
- GET `/my/auctions` - User's auctions

### Bids (`/api/bids`)

- POST `/` - Place bid
- GET `/my/bids` - User's bids
- GET `/my/won` - Won auctions
- GET `/auction/:id` - Auction bids
- GET `/auction/:id/highest` - Highest bid
- GET `/auction/:id/check` - Check user bid

### Dashboard (`/api/dashboard`)

- GET `/` - Dashboard data
- GET `/activity` - Activity summary
- GET `/products/stats` - Product stats
- GET `/auctions/stats` - Auction stats

## Socket.io Events

### Client → Server

- `join-auction` - Join auction room
- `leave-auction` - Leave auction room

### Server → Client

- `new-bid` - New bid placed
- `auction-state` - Current state
- `auction-status-changed` - Status update
- `outbid-notification` - User outbid
- `auction-won` - User won

## Database Schema

### User

- name, email, password
- phone, address
- avatar, role
- isActive, timestamps

### Product

- title, description
- category, condition
- images[], basePrice
- owner (ref: User)
- status, timestamps

### Auction

- product (ref: Product)
- seller (ref: User)
- title, description
- startingBid, currentBid
- minimumIncrement
- startTime, endTime
- status, winner
- totalBids, views
- featured, reservePrice
- timestamps

### Bid

- auction (ref: Auction)
- bidder (ref: User)
- amount, status
- isAutoBid
- metadata, timestamps

## Security Features

- JWT token authentication
- Password hashing (bcrypt)
- Protected routes
- Input validation
- File upload restrictions
- CORS configuration
- Error handling
- XSS protection

## Performance Optimizations

- Database indexing
- Query optimization
- Image size limits
- Pagination
- Caching strategies
- Lazy loading
- Code splitting

## Development Workflow

1. **Setup**

   - Run `setup.ps1` or manual installation
   - Configure environment variables
   - Start MongoDB

2. **Development**

   - Backend: `npm run dev` in backend/
   - Frontend: `npm run dev` in frontend/
   - Test features
   - Check logs

3. **Testing**

   - Create test accounts
   - Test all CRUD operations
   - Verify real-time features
   - Check responsive design

4. **Deployment**
   - Build frontend
   - Configure production env
   - Deploy backend
   - Deploy frontend
   - Test production

## Future Enhancements

- Email notifications
- Payment integration
- Advanced search
- Watchlist feature
- Auto-bidding
- Admin panel
- Analytics
- Mobile app
- Chat system
- Ratings/reviews

---

This structure provides a solid foundation for a production-ready auction platform with room for scalability and additional features.
