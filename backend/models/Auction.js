const mongoose = require("mongoose");

const auctionSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product is required for auction"],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Auction title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Auction description is required"],
    },
    startingBid: {
      type: Number,
      required: [true, "Starting bid is required"],
      min: [0, "Starting bid cannot be negative"],
    },
    currentBid: {
      type: Number,
      default: 0,
    },
    minimumIncrement: {
      type: Number,
      required: [true, "Minimum bid increment is required"],
      default: 1,
      min: [0.01, "Minimum increment must be at least 0.01"],
    },
    startTime: {
      type: Date,
      required: [true, "Auction start time is required"],
    },
    endTime: {
      type: Date,
      required: [true, "Auction end time is required"],
      validate: {
        validator: function (value) {
          return value > this.startTime;
        },
        message: "End time must be after start time",
      },
    },
    status: {
      type: String,
      enum: ["pending", "active", "completed", "cancelled"],
      default: "pending",
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    totalBids: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    reservePrice: {
      type: Number,
      default: null, // Optional reserve price
    },
    reserveMet: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
auctionSchema.index({ status: 1, startTime: 1, endTime: 1 });
auctionSchema.index({ seller: 1, status: 1 });
auctionSchema.index({ featured: 1, status: 1 });
auctionSchema.index({ endTime: 1 });

// Virtual for checking if auction is live
auctionSchema.virtual("isLive").get(function () {
  const now = new Date();
  return (
    this.status === "active" && now >= this.startTime && now <= this.endTime
  );
});

// Method to update auction status based on time
auctionSchema.methods.updateStatus = function () {
  const now = new Date();

  if (this.status === "cancelled") {
    return this.status;
  }

  if (now < this.startTime) {
    this.status = "pending";
  } else if (now >= this.startTime && now <= this.endTime) {
    this.status = "active";
  } else if (now > this.endTime) {
    this.status = "completed";
  }

  return this.status;
};

module.exports = mongoose.model("Auction", auctionSchema);
