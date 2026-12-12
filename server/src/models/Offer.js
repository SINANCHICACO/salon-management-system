
import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Offer name is required"],
      trim: true,
      maxlength: 120,
    },

    code: {
      type: String,
      required: [true, "Promo code is required"],
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 20,
      match: /^[A-Z0-9_-]{3,20}$/,
    },

    type: {
      type: String,
      enum: ["Percentage", "Fixed Amount"],
      required: true,
      default: "Percentage",
    },

    discount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    minPurchase: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    usageLimit: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Usage limit must be a whole number",
      },
    },

    usageCount: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Usage count must be a whole number",
      },
    },

    customerType: {
      type: String,
      enum: [
        "All Customers",
        "New Customers",
        "Returning Customers",
        "VIP Customers",
      ],
      default: "All Customers",
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Promo codes are unique within each salon.
offerSchema.index(
  { business: 1, code: 1 },
  { unique: true }
);

offerSchema.index({
  business: 1,
  status: 1,
  startDate: 1,
  endDate: 1,
});

offerSchema.pre("validate", function (next) {
  if (this.code) {
    this.code = this.code
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
  }

  if (
    this.type === "Percentage" &&
    Number(this.discount) > 100
  ) {
    this.invalidate(
      "discount",
      "Percentage discount cannot exceed 100%"
    );
  }

  if (
    this.startDate &&
    this.endDate &&
    new Date(this.endDate) < new Date(this.startDate)
  ) {
    this.invalidate(
      "endDate",
      "End date must be on or after start date"
    );
  }

  next();
});

const Offer = mongoose.model("Offer", offerSchema);

export default Offer;
