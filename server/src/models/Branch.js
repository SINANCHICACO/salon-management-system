
import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    type: {
      type: String,
      enum: ["Unisex", "Hair", "Beauty", "Spa"],
      default: "Unisex",
    },

    manager: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pinCode: {
      type: String,
      required: true,
      trim: true,
    },

    openingTime: {
      type: String,
      required: true,
      default: "09:00",
    },

    closingTime: {
      type: String,
      required: true,
      default: "20:00",
    },

    workingDays: {
      type: [String],
      required: true,
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      validate: {
        validator: (days) => days.length > 0,
        message: "Select at least one working day.",
      },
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

branchSchema.index(
  { business: 1, code: 1 },
  { unique: true }
);

branchSchema.index(
  { business: 1, phone: 1 },
  { unique: true }
);

branchSchema.index({
  business: 1,
  status: 1,
});

const Branch = mongoose.model("Branch", branchSchema);

export default Branch;
