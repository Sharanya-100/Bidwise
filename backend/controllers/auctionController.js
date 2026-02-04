const Auction = require("../models/Auction");
const Product = require("../models/Product");
const Bid = require("../models/Bid");
const { checkAuctionStatus } = require("../utils/auctionScheduler");

// @desc    Create new auction
// @route   POST /api/auctions
// @access  Private
exports.createAuction = async (req, res, next) => {
  try {
    const {
      productId,
      title,
      description,
      startingBid,
      minimumIncrement,
      startTime,
      endTime,
      reservePrice,
      featured,
    } = req.body;

    // Check if product exists and belongs to user
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to create auction for this product",
      });
    }

    if (product.status === "in_auction") {
      return res.status(400).json({
        success: false,
        message: "Product is already in an auction",
      });
    }

    // Validate dates
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start < now) {
      return res.status(400).json({
        success: false,
        message: "Start time cannot be in the past",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time",
      });
    }

    // Create auction
    const auction = await Auction.create({
      product: productId,
      seller: req.user.id,
      title: title || product.title,
      description: description || product.description,
      startingBid,
      currentBid: 0,
      minimumIncrement,
      startTime: start,
      endTime: end,
      reservePrice,
      featured: featured || false,
      status: start <= now ? "active" : "pending",
    });

    // Update product status
    product.status = "in_auction";
    await product.save();

    const populatedAuction = await Auction.findById(auction._id)
      .populate("product")
      .populate("seller", "name email");

    res.status(201).json({
      success: true,
      message: "Auction created successfully",
      data: populatedAuction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all auctions (with filters)
// @route   GET /api/auctions
// @access  Public
exports.getAuctions = async (req, res, next) => {
  try {
    const {
      status,
      featured,
      category,
      minPrice,
      maxPrice,
      search,
      sort = "-createdAt",
      page = 1,
      limit = 12,
    } = req.query;

    // Build query
    const query = {};

    if (status) query.status = status;
    if (featured === "true") query.featured = true;

    if (minPrice || maxPrice) {
      query.startingBid = {};
      if (minPrice) query.startingBid.$gte = Number(minPrice);
      if (maxPrice) query.startingBid.$lte = Number(maxPrice);
    }

    // Pagination
    const skip = (page - 1) * limit;

    let auctionsQuery = Auction.find(query)
      .populate({
        path: "product",
        select: "title images category condition",
      })
      .populate("seller", "name email")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    // Add search filter if provided
    if (search) {
      const searchRegex = { $regex: search, $options: "i" };
      auctionsQuery = auctionsQuery.where({
        $or: [{ title: searchRegex }, { description: searchRegex }],
      });
    }

    const auctions = await auctionsQuery;

    // Update statuses before returning
    for (let auction of auctions) {
      auction.updateStatus();
      if (auction.isModified("status")) {
        await auction.save();
      }
    }

    const total = await Auction.countDocuments(query);

    res.status(200).json({
      success: true,
      count: auctions.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: auctions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single auction
// @route   GET /api/auctions/:id
// @access  Public
exports.getAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate({
        path: "product",
        populate: { path: "owner", select: "name email phone" },
      })
      .populate("seller", "name email phone avatar")
      .populate("winner", "name email");

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    // Update status
    auction.updateStatus();
    if (auction.isModified("status")) {
      await auction.save();
    }

    // Increment view count
    auction.views += 1;
    await auction.save();

    // Get bid history
    const bids = await Bid.find({ auction: auction._id })
      .populate("bidder", "name email avatar")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        auction,
        recentBids: bids,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update auction
// @route   PUT /api/auctions/:id
// @access  Private
exports.updateAuction = async (req, res, next) => {
  try {
    let auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    // Check ownership
    if (auction.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this auction",
      });
    }

    // Can only update pending auctions
    if (auction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Can only update pending auctions",
      });
    }

    const {
      title,
      description,
      startingBid,
      minimumIncrement,
      startTime,
      endTime,
      featured,
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (startingBid) updateData.startingBid = startingBid;
    if (minimumIncrement) updateData.minimumIncrement = minimumIncrement;
    if (startTime) updateData.startTime = new Date(startTime);
    if (endTime) updateData.endTime = new Date(endTime);
    if (typeof featured !== "undefined") updateData.featured = featured;

    auction = await Auction.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("product")
      .populate("seller", "name email");

    res.status(200).json({
      success: true,
      message: "Auction updated successfully",
      data: auction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel auction
// @route   PUT /api/auctions/:id/cancel
// @access  Private
exports.cancelAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    // Check ownership
    if (auction.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this auction",
      });
    }

    // Can only cancel pending or active auctions with no bids
    if (auction.status === "completed" || auction.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel this auction",
      });
    }

    if (auction.totalBids > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel auction with existing bids",
      });
    }

    auction.status = "cancelled";
    await auction.save();

    // Update product status
    const product = await Product.findById(auction.product);
    if (product) {
      product.status = "listed";
      await product.save();
    }

    res.status(200).json({
      success: true,
      message: "Auction cancelled successfully",
      data: auction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete auction
// @route   DELETE /api/auctions/:id
// @access  Private
exports.deleteAuction = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    // Check ownership
    if (auction.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this auction",
      });
    }

    // Can only delete cancelled auctions or pending auctions with no bids
    if (auction.status === "active" || auction.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete active or completed auctions",
      });
    }

    if (auction.totalBids > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete auction with existing bids",
      });
    }

    // Update product status
    const product = await Product.findById(auction.product);
    if (product && product.status === "in_auction") {
      product.status = "listed";
      await product.save();
    }

    await auction.deleteOne();

    res.status(200).json({
      success: true,
      message: "Auction deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's auctions
// @route   GET /api/auctions/my/auctions
// @access  Private
exports.getMyAuctions = async (req, res, next) => {
  try {
    const auctions = await Auction.find({ seller: req.user.id })
      .populate("product")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: auctions.length,
      data: auctions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured auctions
// @route   GET /api/auctions/featured
// @access  Public
exports.getFeaturedAuctions = async (req, res, next) => {
  try {
    const auctions = await Auction.find({
      featured: true,
      status: { $in: ["pending", "active"] },
    })
      .populate("product")
      .populate("seller", "name email")
      .sort({ startTime: 1 })
      .limit(6);

    res.status(200).json({
      success: true,
      count: auctions.length,
      data: auctions,
    });
  } catch (error) {
    next(error);
  }
};
