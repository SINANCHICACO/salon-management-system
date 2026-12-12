
import express from "express";

import {
  getPayrolls,
  createPayroll,
  updatePayroll,
  markPayrollPaid,
} from "../controllers/employeePayrollController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

// Authentication and active salon protection
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get monthly payroll records
router.get("/", getPayrolls);

// Create payroll
router.post("/", createPayroll);

// Update payroll details
router.patch("/:id", updatePayroll);

// Mark payroll as paid
router.patch("/:id/paid", markPayrollPaid);

export default router;
