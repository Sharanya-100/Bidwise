const express = require("express");
const router = express.Router();
const {
  getDashboard,
  getActivitySummary,
  getProductStats,
  getAuctionStats,
} = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

// All dashboard routes are protected
router.get("/", protect, getDashboard);
router.get("/activity", protect, getActivitySummary);
router.get("/products/stats", protect, getProductStats);
router.get("/auctions/stats", protect, getAuctionStats);

module.exports = router;
