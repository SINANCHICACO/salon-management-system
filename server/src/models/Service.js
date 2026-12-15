
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Service category is required"],
      trim: true,
      default: "Other",
    },

    duration: {
      type: Number,
      required: [true, "Service duration is required"],
      min: [1, "Duration must be at least one minute"],
    },

    price: {
      type: Number,
      required: [true, "Service price is required"],
      min: [0, "Price cannot be negative"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate service names within the same salon.
serviceSchema.index(
  { business: 1, name: 1 },
  { unique: true }
);

const Service = mongoose.model("Service", serviceSchema);

export default Service;
