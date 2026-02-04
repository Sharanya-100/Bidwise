const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const validate = require("../middleware/validator");
const {
  createAuction,
  getAuctions,
  getAuction,
  updateAuction,
  cancelAuction,
  deleteAuction,
  getMyAuctions,
  getFeaturedAuctions,
} = require("../controllers/auctionController");
const { protect, optionalAuth } = require("../middleware/auth");

// Validation rules
const auctionValidation = [
  body("productId").notEmpty().withMessage("Product ID is required"),
  body("startingBid")
    .isFloat({ min: 0 })
    .withMessage("Starting bid must be a positive number"),
  body("minimumIncrement")
    .isFloat({ min: 0.01 })
    .withMessage("Minimum increment must be at least 0.01"),
  body("startTime").isISO8601().withMessage("Valid start time is required"),
  body("endTime").isISO8601().withMessage("Valid end time is required"),
];

// Routes
router.post("/", protect, auctionValidation, validate, createAuction);

router.get("/", optionalAuth, getAuctions);
router.get("/featured", getFeaturedAuctions);
router.get("/my/auctions", protect, getMyAuctions);
router.get("/:id", optionalAuth, getAuction);

router.put("/:id", protect, updateAuction);
router.put("/:id/cancel", protect, cancelAuction);
router.delete("/:id", protect, deleteAuction);

module.exports = router;
