
import express from "express";

import { getEmployeeDashboard } from "../controllers/employeeDashboardController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  requireEmployeePermission,
} from "../middleware/employeePermissionMiddleware.js";

const router = express.Router();

// Employee authentication
router.use(protect);

// Only employees with dashboard.view can access this endpoint
router.get(
  "/",
  requireEmployeePermission("dashboard.view"),
  getEmployeeDashboard
);

export default router;
