const Bid = require("../models/Bid");
const Auction = require("../models/Auction");
const Product = require("../models/Product");

// @desc    Place a bid
// @route   POST /api/bids
// @access  Private
exports.placeBid = async (req, res, next) => {
  try {
    const { auctionId, amount } = req.body;

    if (!auctionId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Please provide auction ID and bid amount",
      });
    }

    // Get auction
    const auction = await Auction.findById(auctionId).populate("product");

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    // Update and check auction status
    auction.updateStatus();
    if (auction.isModified("status")) {
      await auction.save();
    }

    // Check if auction is active
    if (auction.status !== "active") {
      return res.status(400).json({
        success: false,
        message: `Auction is ${auction.status}. Cannot place bid.`,
      });
    }

    // Check if user is the seller
    if (auction.seller.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot bid on your own auction",
      });
    }

    // Validate bid amount
    const minimumBid =
      auction.currentBid > 0
        ? auction.currentBid + auction.minimumIncrement
        : auction.startingBid;

    if (amount < minimumBid) {
      return res.status(400).json({
        success: false,
        message: `Bid must be at least $${minimumBid.toFixed(2)}`,
        minimumBid,
      });
    }

    // Get user's IP and user agent (for tracking)
    const metadata = {
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get("user-agent"),
    };

    // Create bid
    const bid = await Bid.create({
      auction: auctionId,
      bidder: req.user.id,
      amount,
      status: "active",
      metadata,
    });

    // Update previous highest bid to 'outbid'
    await Bid.updateMany(
      {
        auction: auctionId,
        status: "active",
        _id: { $ne: bid._id },
      },
      { $set: { status: "outbid" } }
    );

    // Update auction
    auction.currentBid = amount;
    auction.totalBids += 1;

    // Check if reserve price is met
    if (auction.reservePrice && amount >= auction.reservePrice) {
      auction.reserveMet = true;
    }

    await auction.save();

    // Populate bid for response
    const populatedBid = await Bid.findById(bid._id)
      .populate("bidder", "name email avatar")
      .populate({
        path: "auction",
        populate: { path: "product" },
      });

    // Emit socket event for real-time updates
    try {
      const { getIO } = require("../config/socket");
      const io = getIO();

      io.emit("bid-placed", {
        auctionId: auctionId,
        bidId: bid._id,
      });
    } catch (socketError) {
      console.error("Socket emission error:", socketError.message);
      // Don't fail the request if socket emission fails
    }

    res.status(201).json({
      success: true,
      message: "Bid placed successfully",
      data: populatedBid,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bids for an auction
// @route   GET /api/bids/auction/:auctionId
// @access  Public
exports.getAuctionBids = async (req, res, next) => {
  try {
    const { auctionId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    const skip = (page - 1) * limit;

    const bids = await Bid.find({ auction: auctionId })
      .populate("bidder", "name email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Bid.countDocuments({ auction: auctionId });

    res.status(200).json({
      success: true,
      count: bids.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: bids,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bids
// @route   GET /api/bids/my/bids
// @access  Private
exports.getMyBids = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = { bidder: req.user.id };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const bids = await Bid.find(query)
      .populate({
        path: "auction",
        populate: { path: "product" },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Bid.countDocuments(query);

    res.status(200).json({
      success: true,
      count: bids.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: bids,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get highest bid for an auction
// @route   GET /api/bids/auction/:auctionId/highest
// @access  Public
exports.getHighestBid = async (req, res, next) => {
  try {
    const { auctionId } = req.params;

    const highestBid = await Bid.getHighestBid(auctionId);

    res.status(200).json({
      success: true,
      data: highestBid,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get auctions won by user
// @route   GET /api/bids/my/won
// @access  Private
exports.getMyWonAuctions = async (req, res, next) => {
  try {
    const wonBids = await Bid.find({
      bidder: req.user.id,
      status: "won",
    })
      .populate({
        path: "auction",
        populate: [
          { path: "product" },
          { path: "seller", select: "name email phone" },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: wonBids.length,
      data: wonBids,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if user has bid on auction
// @route   GET /api/bids/auction/:auctionId/check
// @access  Private
exports.checkUserBid = async (req, res, next) => {
  try {
    const { auctionId } = req.params;

    const userBids = await Bid.find({
      auction: auctionId,
      bidder: req.user.id,
    }).sort({ createdAt: -1 });

    const hasBid = userBids.length > 0;
    const highestUserBid = hasBid ? userBids[0] : null;

    res.status(200).json({
      success: true,
      data: {
        hasBid,
        totalBids: userBids.length,
        highestBid: highestUserBid,
      },
    });
  } catch (error) {
    next(error);
  }
};
