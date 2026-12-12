
import express from "express";

import {
  getMyAppointments,
} from "../controllers/employeeAppointmentController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireEmployeePermission,
} from "../middleware/employeePermissionMiddleware.js";

const router = express.Router();

// Verify employee authentication
router.use(protect);

// Only employees with appointments.view permission
router.get(
  "/",
  requireEmployeePermission("appointments.view"),
  getMyAppointments
);

export default router;
