import mongoose from "mongoose";

const customerPackageSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServicePackagePlan",
      required: true,
    },

    packageName: {
      type: String,
      required: true,
      trim: true,
    },

    service: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    totalVisits: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Total visits must be a whole number.",
      },
    },

    usedVisits: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Used visits must be a whole number.",
      },
    },

    remainingVisits: {
      type: Number,
      required: true,
      min: 0,
    },

    purchaseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Expired", "Cancelled"],
      default: "Active",
    },

    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "Partial"],
      default: "Paid",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Keep visit counts consistent.
customerPackageSchema.pre("validate", function () {
  if (this.totalVisits != null && this.usedVisits != null) {
    this.remainingVisits = this.totalVisits - this.usedVisits;
  }

  if (this.remainingVisits < 0) {
    this.invalidate(
      "usedVisits",
      "Used visits cannot exceed total visits."
    );
  }
});

customerPackageSchema.index({
  business: 1,
  customerId: 1,
  status: 1,
});

customerPackageSchema.index({
  business: 1,
  expiryDate: 1,
});

const CustomerPackage = mongoose.model(
  "CustomerPackage",
  customerPackageSchema
);

export default CustomerPackage;