const Auction = require("../models/Auction");
const Bid = require("../models/Bid");

/**
 * Update auction statuses based on current time
 * This should be called periodically (via cron job or scheduler)
 */
const updateAuctionStatuses = async () => {
  try {
    const now = new Date();

    // Update pending auctions that should be active
    await Auction.updateMany(
      {
        status: "pending",
        startTime: { $lte: now },
        endTime: { $gte: now },
      },
      {
        $set: { status: "active" },
      }
    );

    // Update active auctions that should be completed
    const completedAuctions = await Auction.updateMany(
      {
        status: "active",
        endTime: { $lt: now },
      },
      {
        $set: { status: "completed" },
      }
    );

    if (completedAuctions.modifiedCount > 0) {
      // Find all newly completed auctions and set winners
      const newlyCompleted = await Auction.find({
        status: "completed",
        winner: null,
      });

      for (const auction of newlyCompleted) {
        const highestBid = await Bid.findOne({ auction: auction._id })
          .sort({ amount: -1, createdAt: 1 })
          .populate("bidder");

        if (highestBid) {
          auction.winner = highestBid.bidder._id;
          auction.currentBid = highestBid.amount;

          // Update bid statuses
          await Bid.updateOne(
            { _id: highestBid._id },
            { $set: { status: "won" } }
          );

          await Bid.updateMany(
            {
              auction: auction._id,
              _id: { $ne: highestBid._id },
              status: "active",
            },
            { $set: { status: "lost" } }
          );

          await auction.save();
        }
      }
    }

    return {
      success: true,
      message: "Auction statuses updated successfully",
    };
  } catch (error) {
    console.error("Error updating auction statuses:", error);
    return {
      success: false,
      message: "Failed to update auction statuses",
      error: error.message,
    };
  }
};

/**
 * Check if a specific auction status needs updating
 */
const checkAuctionStatus = async (auctionId) => {
  try {
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      throw new Error("Auction not found");
    }

    const originalStatus = auction.status;
    auction.updateStatus();

    if (originalStatus !== auction.status) {
      await auction.save();
      return {
        updated: true,
        oldStatus: originalStatus,
        newStatus: auction.status,
      };
    }

    return { updated: false, status: auction.status };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  updateAuctionStatuses,
  checkAuctionStatus,
};
