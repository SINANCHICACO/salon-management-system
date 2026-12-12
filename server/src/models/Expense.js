
import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Rent",
        "Utilities",
        "Salaries",
        "Products & Supplies",
        "Maintenance",
        "Marketing",
        "Travel",
        "Software & Subscriptions",
        "Other",
      ],
      default: "Other",
    },

    vendor: {
      type: String,
      trim: true,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    date: {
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
        "Other",
      ],
      default: "UPI",
    },

    status: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Paid",
    },

    recurring: {
      type: Boolean,
      default: false,
    },

    frequency: {
      type: String,
      enum: ["Daily", "Weekly", "Monthly", "Quarterly", "Yearly", ""],
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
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

expenseSchema.index({
  business: 1,
  date: -1,
});

expenseSchema.index({
  business: 1,
  category: 1,
  status: 1,
});

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
