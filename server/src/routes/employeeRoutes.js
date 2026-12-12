
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from "../controllers/employeeController.js";

const router = express.Router();

// Authentication and authorization
router.use(protect);
router.use(authorize("salon_owner"));

// Verify selected business
router.use(requireActiveBusiness);

// Employee routes
router.get("/", getEmployees);
router.post("/", createEmployee);
router.patch("/:id", updateEmployee);
router.patch("/:id/status", updateEmployeeStatus);

export default router;
