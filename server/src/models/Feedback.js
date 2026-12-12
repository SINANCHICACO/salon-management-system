import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    customer: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    service: {
      type: String,
      required: true,
      trim: true,
    },

    employee: {
      type: String,
      required: true,
      trim: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    category: {
      type: String,
      enum: [
        "Service Quality",
        "Staff Behaviour",
        "Cleanliness",
        "Waiting Time",
        "Pricing",
        "Other",
      ],
      required: true,
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["New", "In Review", "Resolved"],
      default: "New",
    },

    response: {
      type: String,
      trim: true,
      default: "",
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ business: 1, date: -1 });
feedbackSchema.index({ business: 1, status: 1 });

const Feedback = mongoose.model("Feedback", feedbackSchema);

export default Feedback;