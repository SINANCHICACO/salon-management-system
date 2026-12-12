
import express from "express";

import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

// Authentication and active business access
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get all expenses (supports filters)
router.get("/", getExpenses);

// Get a single expense
router.get("/:id", getExpenseById);

// Create expense
router.post("/", createExpense);

// Update expense
router.put("/:id", updateExpense);

// Delete expense
router.delete("/:id", deleteExpense);

export default router;
