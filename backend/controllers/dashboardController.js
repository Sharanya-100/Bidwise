const User = require("../models/User");
const Product = require("../models/Product");
const Auction = require("../models/Auction");
const Bid = require("../models/Bid");

// @desc    Get user dashboard data
// @route   GET /api/dashboard
// @access  Private
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get user's products
    const products = await Product.find({ owner: userId });
    const productStats = {
      total: products.length,
      listed: products.filter((p) => p.status === "listed").length,
      inAuction: products.filter((p) => p.status === "in_auction").length,
      sold: products.filter((p) => p.status === "sold").length,
    };

    // Get user's auctions
    const auctions = await Auction.find({ seller: userId }).populate(
      "product",
      "title images"
    );

    const auctionStats = {
      total: auctions.length,
      pending: auctions.filter((a) => a.status === "pending").length,
      active: auctions.filter((a) => a.status === "active").length,
      completed: auctions.filter((a) => a.status === "completed").length,
      cancelled: auctions.filter((a) => a.status === "cancelled").length,
    };

    // Get user's bids
    const bids = await Bid.find({ bidder: userId }).populate({
      path: "auction",
      populate: { path: "product", select: "title images" },
    });

    const bidStats = {
      total: bids.length,
      active: bids.filter((b) => b.status === "active").length,
      outbid: bids.filter((b) => b.status === "outbid").length,
      won: bids.filter((b) => b.status === "won").length,
      lost: bids.filter((b) => b.status === "lost").length,
    };

    // Get won auctions
    const wonAuctions = await Auction.find({
      winner: userId,
      status: "completed",
    }).populate("product", "title images basePrice");

    // Get recent activity
    const recentProducts = products.slice(0, 5);
    const recentAuctions = auctions.slice(0, 5);
    const recentBids = bids.slice(0, 10);

    // Calculate total earnings from won auctions (as seller)
    const completedAuctions = auctions.filter(
      (a) => a.status === "completed" && a.winner
    );
    const totalEarnings = completedAuctions.reduce(
      (sum, auction) => sum + auction.currentBid,
      0
    );

    // Calculate total spent on won auctions (as bidder)
    const totalSpent = wonAuctions.reduce(
      (sum, auction) => sum + auction.currentBid,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        user: req.user,
        stats: {
          products: productStats,
          auctions: auctionStats,
          bids: bidStats,
          wonAuctions: wonAuctions.length,
          totalEarnings,
          totalSpent,
        },
        recent: {
          products: recentProducts,
          auctions: recentAuctions,
          bids: recentBids,
          wonAuctions: wonAuctions.slice(0, 5),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's activity summary
// @route   GET /api/dashboard/activity
// @access  Private
exports.getActivitySummary = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get counts using aggregation for better performance
    const [productCount, auctionCount, bidCount, wonCount] = await Promise.all([
      Product.countDocuments({ owner: userId }),
      Auction.countDocuments({ seller: userId }),
      Bid.countDocuments({ bidder: userId }),
      Auction.countDocuments({ winner: userId, status: "completed" }),
    ]);

    // Get active auctions count
    const activeAuctionsCount = await Auction.countDocuments({
      seller: userId,
      status: "active",
    });

    // Get active bids count (bids on ongoing auctions)
    const activeBidsCount = await Bid.countDocuments({
      bidder: userId,
      status: "active",
    });

    res.status(200).json({
      success: true,
      data: {
        totalProducts: productCount,
        totalAuctions: auctionCount,
        totalBids: bidCount,
        auctionsWon: wonCount,
        activeAuctions: activeAuctionsCount,
        activeBids: activeBidsCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed product statistics
// @route   GET /api/dashboard/products/stats
// @access  Private
exports.getProductStats = async (req, res, next) => {
  try {
    const stats = await Product.aggregate([
      { $match: { owner: req.user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalValue: { $sum: "$basePrice" },
        },
      },
    ]);

    const categoryStats = await Product.aggregate([
      { $match: { owner: req.user._id } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus: stats,
        byCategory: categoryStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed auction statistics
// @route   GET /api/dashboard/auctions/stats
// @access  Private
exports.getAuctionStats = async (req, res, next) => {
  try {
    const stats = await Auction.aggregate([
      { $match: { seller: req.user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalBids: { $sum: "$totalBids" },
          totalViews: { $sum: "$views" },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, "$currentBid", 0],
            },
          },
        },
      },
    ]);

    // Get performance metrics
    const performanceMetrics = await Auction.aggregate([
      { $match: { seller: req.user._id, status: "completed" } },
      {
        $group: {
          _id: null,
          avgBids: { $avg: "$totalBids" },
          avgViews: { $avg: "$views" },
          totalRevenue: { $sum: "$currentBid" },
          auctionCount: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus: stats,
        performance: performanceMetrics[0] || {
          avgBids: 0,
          avgViews: 0,
          totalRevenue: 0,
          auctionCount: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
