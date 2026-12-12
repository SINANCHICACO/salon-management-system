
import mongoose from "mongoose";
import Expense from "../models/Expense.js";

// ==========================================
// CONSTANTS
// ==========================================

const VALID_CATEGORIES = [
  "Rent",
  "Utilities",
  "Salaries",
  "Products & Supplies",
  "Maintenance",
  "Marketing",
  "Travel",
  "Software & Subscriptions",
  "Other",
];

const VALID_PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
  "Other",
];

const VALID_STATUSES = ["Paid", "Pending"];

const VALID_FREQUENCIES = [
  "Daily",
  "Weekly",
  "Monthly",
  "Quarterly",
  "Yearly",
];

// ==========================================
// VALIDATE EXPENSE DATA
// ==========================================

const validateExpenseData = (data) => {
  const {
    title,
    category,
    amount,
    date,
    paymentMethod,
    status,
    recurring,
    frequency,
  } = data;

  if (title !== undefined && !title.trim()) {
    return "Expense title is required.";
  }

  if (
    category !== undefined &&
    !VALID_CATEGORIES.includes(category)
  ) {
    return "Invalid expense category.";
  }

  if (amount !== undefined) {
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return "Enter a valid expense amount greater than zero.";
    }
  }

  if (date !== undefined && Number.isNaN(Date.parse(date))) {
    return "Enter a valid expense date.";
  }

  if (
    paymentMethod !== undefined &&
    !VALID_PAYMENT_METHODS.includes(paymentMethod)
  ) {
    return "Invalid payment method.";
  }

  if (
    status !== undefined &&
    !VALID_STATUSES.includes(status)
  ) {
    return "Invalid expense status.";
  }

  if (
    recurring !== undefined &&
    typeof recurring !== "boolean"
  ) {
    return "Recurring must be true or false.";
  }

  if (
    frequency !== undefined &&
    !VALID_FREQUENCIES.includes(frequency) &&
    frequency !== ""
  ) {
    return "Invalid recurring frequency.";
  }

  return null;
};

// ==========================================
// GET ALL EXPENSES
// ==========================================

export const getExpenses = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      startDate,
      endDate,
      recurring,
    } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    if (recurring !== undefined) {
      if (!["true", "false"].includes(recurring)) {
        return res.status(400).json({
          success: false,
          message: "Invalid recurring filter.",
        });
      }

      filter.recurring = recurring === "true";
    }

    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date.",
          });
        }

        start.setHours(0, 0, 0, 0);
        filter.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date.",
          });
        }

        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }

      if (
        filter.date.$gte &&
        filter.date.$lte &&
        filter.date.$gte > filter.date.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date.",
        });
      }
    }

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { vendor: searchRegex },
        { notes: searchRegex },
      ];
    }

    const expenses = await Expense.find(filter)
      .populate("createdBy", "name email")
      .sort({ date: -1, createdAt: -1 });

    const totalAmount = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const paidAmount = expenses
      .filter((expense) => expense.status === "Paid")
      .reduce((sum, expense) => sum + expense.amount, 0);

    const pendingAmount = expenses
      .filter((expense) => expense.status === "Pending")
      .reduce((sum, expense) => sum + expense.amount, 0);

    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses,
      summary: {
        totalAmount,
        paidAmount,
        pendingAmount,
        totalExpenses: expenses.length,
      },
    });
  } catch (error) {
    console.error("Get expenses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch expenses.",
    });
  }
};

// ==========================================
// GET SINGLE EXPENSE
// ==========================================

export const getExpenseById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    const expense = await Expense.findOne({
      _id: req.params.id,
      business: req.business._id,
    }).populate("createdBy", "name email");

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    return res.status(200).json({
      success: true,
      expense,
    });
  } catch (error) {
    console.error("Get expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch expense.",
    });
  }
};

// ==========================================
// CREATE EXPENSE
// ==========================================

export const createExpense = async (req, res) => {
  try {
    const {
      title,
      category = "Other",
      vendor = "",
      amount,
      date,
      paymentMethod = "UPI",
      status = "Paid",
      recurring = false,
      frequency = "",
      notes = "",
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Expense title is required.",
      });
    }

    if (amount === undefined || amount === "") {
      return res.status(400).json({
        success: false,
        message: "Expense amount is required.",
      });
    }

    const validationError = validateExpenseData({
      title,
      category,
      amount,
      date,
      paymentMethod,
      status,
      recurring,
      frequency,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (recurring && !frequency) {
      return res.status(400).json({
        success: false,
        message: "Select a frequency for recurring expenses.",
      });
    }

    if (!recurring && frequency) {
      return res.status(400).json({
        success: false,
        message: "Frequency can only be set for recurring expenses.",
      });
    }

    const expense = await Expense.create({
      business: req.business._id,
      title: title.trim(),
      category,
      vendor: vendor?.trim() || "",
      amount: Number(amount),
      date: date || new Date(),
      paymentMethod,
      status,
      recurring,
      frequency: recurring ? frequency : "",
      notes: notes?.trim() || "",
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Expense created successfully.",
      expense,
    });
  } catch (error) {
    console.error("Create expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create expense.",
    });
  }
};

// ==========================================
// UPDATE EXPENSE
// ==========================================

export const updateExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    const expense = await Expense.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    const validationError = validateExpenseData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const allowedFields = [
      "title",
      "category",
      "vendor",
      "amount",
      "date",
      "paymentMethod",
      "status",
      "recurring",
      "frequency",
      "notes",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === "title" || field === "vendor" || field === "notes") {
          expense[field] = req.body[field].trim();
        } else if (field === "amount") {
          expense[field] = Number(req.body[field]);
        } else {
          expense[field] = req.body[field];
        }
      }
    }

    if (expense.recurring && !expense.frequency) {
      return res.status(400).json({
        success: false,
        message: "Select a frequency for recurring expenses.",
      });
    }

    if (!expense.recurring) {
      expense.frequency = "";
    }

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      expense,
    });
  } catch (error) {
    console.error("Update expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update expense.",
    });
  }
};

// ==========================================
// DELETE EXPENSE
// ==========================================

export const deleteExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete expense.",
    });
  }
};
