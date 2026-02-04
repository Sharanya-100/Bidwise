const socketIO = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Auction = require("../models/Auction");
const Bid = require("../models/Bid");

let io;

const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.split(" ")[1];

      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (user) {
          socket.user = user;
        }
      }

      // Allow connection even without auth (for public auction viewing)
      next();
    } catch (error) {
      console.error("Socket auth error:", error.message);
      // Still allow connection for public data
      next();
    }
  });

  io.on("connection", (socket) => {
    console.log(
      `✅ Socket connected: ${socket.id}${
        socket.user ? ` | User: ${socket.user.name}` : " | Guest"
      }`
    );

    // Join auction room
    socket.on("join-auction", async (auctionId) => {
      try {
        const auction = await Auction.findById(auctionId);

        if (!auction) {
          socket.emit("error", { message: "Auction not found" });
          return;
        }

        socket.join(`auction-${auctionId}`);
        console.log(`User joined auction room: auction-${auctionId}`);

        // Send current auction state
        const highestBid = await Bid.findOne({ auction: auctionId })
          .sort({ amount: -1, createdAt: 1 })
          .populate("bidder", "name email");

        socket.emit("auction-state", {
          auction: {
            id: auction._id,
            currentBid: auction.currentBid,
            totalBids: auction.totalBids,
            status: auction.status,
            endTime: auction.endTime,
          },
          highestBid,
        });
      } catch (error) {
        console.error("Join auction error:", error);
        socket.emit("error", { message: "Failed to join auction" });
      }
    });

    // Leave auction room
    socket.on("leave-auction", (auctionId) => {
      socket.leave(`auction-${auctionId}`);
      console.log(`User left auction room: auction-${auctionId}`);
    });

    // Handle new bid (validation happens in controller, this is just for broadcasting)
    socket.on("bid-placed", async (data) => {
      try {
        const { auctionId, bidId } = data;

        const bid = await Bid.findById(bidId)
          .populate("bidder", "name email avatar")
          .populate("auction");

        if (!bid) return;

        const auction = await Auction.findById(auctionId);

        // Broadcast to all users in the auction room
        io.to(`auction-${auctionId}`).emit("new-bid", {
          bid: {
            id: bid._id,
            amount: bid.amount,
            bidder: bid.bidder,
            createdAt: bid.createdAt,
          },
          auction: {
            id: auction._id,
            currentBid: auction.currentBid,
            totalBids: auction.totalBids,
          },
        });

        // Notify previous highest bidder (if exists)
        const previousBids = await Bid.find({
          auction: auctionId,
          _id: { $ne: bidId },
          status: "outbid",
        }).populate("bidder");

        previousBids.forEach((prevBid) => {
          io.to(`user-${prevBid.bidder._id}`).emit("outbid-notification", {
            auction: {
              id: auction._id,
              title: bid.auction.title,
            },
            newBid: bid.amount,
            yourBid: prevBid.amount,
          });
        });

        console.log(
          `New bid broadcast for auction ${auctionId}: $${bid.amount}`
        );
      } catch (error) {
        console.error("Bid placed socket error:", error);
      }
    });

    // Join user's personal room for notifications
    if (socket.user) {
      socket.join(`user-${socket.user._id}`);
    }

    // Handle auction status changes
    socket.on("auction-status-update", async (data) => {
      try {
        const { auctionId, status } = data;

        io.to(`auction-${auctionId}`).emit("auction-status-changed", {
          auctionId,
          status,
        });

        if (status === "completed") {
          const auction = await Auction.findById(auctionId).populate(
            "winner",
            "name email"
          );

          if (auction && auction.winner) {
            io.to(`user-${auction.winner._id}`).emit("auction-won", {
              auction: {
                id: auction._id,
                title: auction.title,
                winningBid: auction.currentBid,
              },
            });
          }
        }
      } catch (error) {
        console.error("Auction status update error:", error);
      }
    });

    // Handle typing indicators (for future chat feature)
    socket.on("typing", (data) => {
      socket.to(`auction-${data.auctionId}`).emit("user-typing", {
        userId: socket.user?._id,
        userName: socket.user?.name,
      });
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });

    // Handle errors
    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  // Auction status scheduler - check every minute
  setInterval(async () => {
    try {
      const now = new Date();

      // Find auctions that just became active
      const newlyActive = await Auction.find({
        status: "pending",
        startTime: { $lte: now },
      });

      for (const auction of newlyActive) {
        auction.status = "active";
        await auction.save();

        io.to(`auction-${auction._id}`).emit("auction-status-changed", {
          auctionId: auction._id,
          status: "active",
          message: "Auction has started!",
        });

        console.log(`Auction ${auction._id} is now active`);
      }

      // Find auctions that just completed
      const newlyCompleted = await Auction.find({
        status: "active",
        endTime: { $lt: now },
      });

      for (const auction of newlyCompleted) {
        auction.status = "completed";

        const highestBid = await Bid.findOne({ auction: auction._id })
          .sort({ amount: -1, createdAt: 1 })
          .populate("bidder");

        if (highestBid) {
          auction.winner = highestBid.bidder._id;
          auction.currentBid = highestBid.amount;

          // Update bid statuses
          await Bid.updateOne({ _id: highestBid._id }, { status: "won" });
          await Bid.updateMany(
            { auction: auction._id, _id: { $ne: highestBid._id } },
            { status: "lost" }
          );

          // Notify winner
          io.to(`user-${highestBid.bidder._id}`).emit("auction-won", {
            auction: {
              id: auction._id,
              title: auction.title,
              winningBid: auction.currentBid,
            },
          });
        }

        await auction.save();

        io.to(`auction-${auction._id}`).emit("auction-status-changed", {
          auctionId: auction._id,
          status: "completed",
          winner: auction.winner,
          finalBid: auction.currentBid,
          message: "Auction has ended!",
        });

        console.log(`Auction ${auction._id} is now completed`);
      }
    } catch (error) {
      console.error("Auction scheduler error:", error);
    }
  }, 60000); // Check every minute

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

module.exports = { initializeSocket, getIO };
