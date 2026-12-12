
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // User who receives this notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Related business, if applicable
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },

    // Notification category
    type: {
      type: String,
      required: true,
      enum: [
        "business_submitted",
        "business_approved",
        "business_rejected",
        "business_suspended",
        "business_reactivated",
        "general",
      ],
    },

    // Notification heading
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    // Notification description
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    // Read status
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },

    readAt: {
      type: Date,
      default: null,
    },

    // Optional navigation destination
    actionUrl: {
      type: String,
      default: "",
      trim: true,
    },

    // Additional notification information
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Efficiently retrieve a user's latest notifications
notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});

// Efficiently count unread notifications
notificationSchema.index({
  recipient: 1,
  isRead: 1,
});

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
