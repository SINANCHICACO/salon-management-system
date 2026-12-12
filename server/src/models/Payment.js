
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    // New owner relationship
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // Legacy business relationship
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      index: true,
    },

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "UPI",
        "Bank Transfer",
        "Card",
        "Cheque",
        "Other",
      ],
      required: true,
    },

    transactionId: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    receiptNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    status: {
      type: String,
      enum: ["Paid", "Pending", "Failed", "Refunded"],
      default: "Paid",
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ owner: 1, paymentDate: -1 });
paymentSchema.index({ business: 1, paymentDate: -1 });
paymentSchema.index({ subscription: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
