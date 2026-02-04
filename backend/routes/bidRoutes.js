const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const validate = require("../middleware/validator");
const {
  placeBid,
  getAuctionBids,
  getMyBids,
  getHighestBid,
  getMyWonAuctions,
  checkUserBid,
} = require("../controllers/bidController");
const { protect, optionalAuth } = require("../middleware/auth");

// Validation rules
const bidValidation = [
  body("auctionId").notEmpty().withMessage("Auction ID is required"),
  body("amount")
    .isFloat({ min: 0 })
    .withMessage("Bid amount must be a positive number"),
];

// Routes
router.post("/", protect, bidValidation, validate, placeBid);

router.get("/my/bids", protect, getMyBids);
router.get("/my/won", protect, getMyWonAuctions);
router.get("/auction/:auctionId", optionalAuth, getAuctionBids);
router.get("/auction/:auctionId/highest", getHighestBid);
router.get("/auction/:auctionId/check", protect, checkUserBid);

module.exports = router;
