
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    // New relationship: subscription belongs to an owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null,
    },

    // Legacy relationship: retained for existing subscriptions
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      index: true,
    },

    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: "End date must be after the start date.",
      },
    },

    amount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative."],
    },

    status: {
      type: String,
      enum: [
        "Trial",
        "Active",
        "Expired",
        "Suspended",
        "Cancelled",
      ],
      default: "Active",
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Unpaid", "Trial"],
      default: "Pending",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({
  owner: 1,
  status: 1,
});

subscriptionSchema.index({
  business: 1,
  status: 1,
});

const Subscription = mongoose.model(
  "Subscription",
  subscriptionSchema
);

export default Subscription;
