
import mongoose from "mongoose";

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plan name is required."],
      trim: true,
      maxlength: [80, "Plan name cannot exceed 80 characters."],
    },

    price: {
      type: Number,
      required: [true, "Plan price is required."],
      min: [0, "Plan price cannot be negative."],
    },

    duration: {
      type: Number,
      required: [true, "Plan duration is required."],
      min: [1, "Plan duration must be at least one day."],
      validate: {
        validator: Number.isInteger,
        message: "Plan duration must be a whole number.",
      },
    },

    branches: {
      type: Number,
      required: true,
      default: 1,
      min: [1, "Branch limit must be at least one."],
      validate: {
        validator: Number.isInteger,
        message: "Branch limit must be a whole number.",
      },
    },

    employees: {
      type: Number,
      required: true,
      default: 1,
      min: [1, "Employee limit must be at least one."],
      validate: {
        validator: Number.isInteger,
        message: "Employee limit must be a whole number.",
      },
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate plan names, ignoring letter case.
subscriptionPlanSchema.index(
  { name: 1 },
  {
    unique: true,
    collation: {
      locale: "en",
      strength: 2,
    },
  }
);

const SubscriptionPlan = mongoose.model(
  "SubscriptionPlan",
  subscriptionPlanSchema
);

export default SubscriptionPlan;
