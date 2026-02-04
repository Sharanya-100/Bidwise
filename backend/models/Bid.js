const mongoose = require("mongoose");

const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auction",
      required: [true, "Auction reference is required"],
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Bidder reference is required"],
    },
    amount: {
      type: Number,
      required: [true, "Bid amount is required"],
      min: [0, "Bid amount cannot be negative"],
    },
    status: {
      type: String,
      enum: ["active", "outbid", "won", "lost"],
      default: "active",
    },
    isAutoBid: {
      type: Boolean,
      default: false,
    },
    metadata: {
      ipAddress: String,
      userAgent: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
bidSchema.index({ auction: 1, createdAt: -1 });
bidSchema.index({ bidder: 1, status: 1 });
bidSchema.index({ auction: 1, amount: -1 });
bidSchema.index({ auction: 1, bidder: 1 });

// Compound index for finding highest bid per auction
bidSchema.index({ auction: 1, amount: -1, createdAt: -1 });

// Pre-save validation to ensure bid is higher than current highest
bidSchema.pre("save", async function (next) {
  if (this.isNew) {
    const Auction = mongoose.model("Auction");
    const auction = await Auction.findById(this.auction);

    if (!auction) {
      return next(new Error("Auction not found"));
    }

    if (auction.status !== "active") {
      return next(new Error("Auction is not active"));
    }

    const now = new Date();
    if (now < auction.startTime || now > auction.endTime) {
      return next(new Error("Auction is not currently running"));
    }

    // Check if bid meets minimum requirements
    const minimumBid =
      auction.currentBid > 0
        ? auction.currentBid + auction.minimumIncrement
        : auction.startingBid;

    if (this.amount < minimumBid) {
      return next(new Error(`Bid must be at least ${minimumBid}`));
    }

    // Check if user is not the seller
    if (auction.seller.toString() === this.bidder.toString()) {
      return next(new Error("Seller cannot bid on their own auction"));
    }
  }

  next();
});

// Static method to get highest bid for an auction
bidSchema.statics.getHighestBid = async function (auctionId) {
  const bids = await this.find({ auction: auctionId })
    .sort({ amount: -1, createdAt: -1 })
    .limit(1)
    .populate("bidder", "name email");

  return bids[0] || null;
};

// Static method to get bid history for an auction
bidSchema.statics.getAuctionHistory = async function (auctionId, limit = 20) {
  return await this.find({ auction: auctionId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("bidder", "name email avatar");
};

module.exports = mongoose.model("Bid", bidSchema);
