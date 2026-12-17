
import express from "express";

import { getEmployeeDashboard } from "../controllers/employeeDashboardController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  requireEmployeePermission,
} from "../middleware/employeePermissionMiddleware.js";

const router = express.Router();

// Authenticate the user
router.use(protect);

// Employee dashboard
// Only authenticated employees with dashboard.view permission can access this route.
router.get(
  "/",
  requireEmployeePermission("dashboard.view"),
  getEmployeeDashboard
);

export default router;
