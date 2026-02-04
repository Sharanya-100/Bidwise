require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const { initializeSocket } = require("./config/socket");
const { errorHandler, notFound } = require("./middleware/error");
const { updateAuctionStatuses } = require("./utils/auctionScheduler");

// Initialize express app
const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// Initialize Socket.io
initializeSocket(server);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/auctions", require("./routes/auctionRoutes"));
app.use("/api/bids", require("./routes/bidRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bid-Wise API is running",
    timestamp: new Date().toISOString(),
  });
});

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Bid-Wise API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      products: "/api/products",
      auctions: "/api/auctions",
      bids: "/api/bids",
      dashboard: "/api/dashboard",
    },
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Periodic auction status update (every 5 minutes)
setInterval(async () => {
  console.log("Running auction status update...");
  await updateAuctionStatuses();
}, 5 * 60 * 1000);

// Run initial status update on startup
setTimeout(async () => {
  console.log("Initial auction status update...");
  await updateAuctionStatuses();
}, 5000);

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║              🎯 BID-WISE API SERVER STARTED 🎯               ║
║                                                              ║
║  Server running on: http://localhost:${PORT}                    ║
║  Environment: ${
    process.env.NODE_ENV || "development"
  }                                   ║
║                                                              ║
║  Available Endpoints:                                        ║
║  • Auth:       /api/auth                                     ║
║  • Products:   /api/products                                 ║
║  • Auctions:   /api/auctions                                 ║
║  • Bids:       /api/bids                                     ║
║  • Dashboard:  /api/dashboard                                ║
║                                                              ║
║  Socket.io:    ✅ Real-time bidding enabled                  ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle SIGTERM
process.on("SIGTERM", () => {
  console.log("👋 SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("💤 Process terminated");
  });
});

module.exports = app;
