
import mongoose from "mongoose";

const businessSchema = new mongoose.Schema(
  {
    // Business owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Business information
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Permanent public website slug
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    // Whether the owner has already changed/customized the URL
    slugChangeUsed: {
      type: Boolean,
      default: false,
    },

    // Optional one-time suffix selected by the owner
    slugSuffix: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
      maxlength: 6,
    },

    businessType: {
      type: String,
      required: true,
      enum: [
        "Beauty Salon",
        "Hair Salon",
        "Spa",
        "Barbershop",
        "Nail Salon",
        "Unisex Salon",
        "Other",
      ],
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // Address
    address: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },

    state: {
      type: String,
      trim: true,
      default: "",
    },

    pincode: {
      type: String,
      trim: true,
      default: "",
    },

    // Business status
    status: {
      type: String,
      enum: ["pending", "active", "rejected", "suspended"],
      default: "pending",
      index: true,
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    ownerDashboardDismissed: {
      type: Boolean,
      default: false,
    },
    
    // Subscription
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Owner business lookup
businessSchema.index({ owner: 1, status: 1 });

// Find the earliest registered business belonging to an owner
businessSchema.index({ owner: 1, createdAt: 1, _id: 1 });

const Business = mongoose.model("Business", businessSchema);

export default Business;
