import mongoose from "mongoose";

const servicePackagePlanSchema = new mongoose.Schema(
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

    service: {
      type: String,
      required: true,
      trim: true,
    },

    visits: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Number of visits must be a whole number.",
      },
    },

    price: {
      type: Number,
      required: true,
      min: 0.01,
    },

    validity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Validity must be a whole number of days.",
      },
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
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

servicePackagePlanSchema.index({ business: 1, status: 1 });

const ServicePackagePlan = mongoose.model(
  "ServicePackagePlan",
  servicePackagePlanSchema
);

export default ServicePackagePlan;