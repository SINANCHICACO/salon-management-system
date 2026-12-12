import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Campaign name is required"],
      trim: true,
      maxlength: 150,
    },

    channel: {
      type: String,
      enum: ["WhatsApp", "SMS", "Email", "In-store", "Social Media"],
      default: "WhatsApp",
      required: true,
    },

    audience: {
      type: String,
      enum: [
        "All Customers",
        "New Customers",
        "Returning Customers",
        "VIP Customers",
        "Inactive Customers",
      ],
      default: "All Customers",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    budget: {
      type: Number,
      default: 0,
      min: 0,
    },

    sent: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Sent count must be a whole number",
      },
    },

    reached: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Reach count must be a whole number",
      },
    },

    conversions: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Conversions must be a whole number",
      },
    },

    status: {
      type: String,
      enum: ["Scheduled", "Active", "Paused", "Completed", "Cancelled"],
      default: "Scheduled",
    },

    message: {
      type: String,
      required: [true, "Campaign message is required"],
      trim: true,
      maxlength: 5000,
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

// Validate campaign dates
campaignSchema.pre("validate", function (next) {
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

// Useful indexes for business-specific campaign queries
campaignSchema.index({
  business: 1,
  status: 1,
  startDate: 1,
});

const Campaign = mongoose.model("Campaign", campaignSchema);

export default Campaign;