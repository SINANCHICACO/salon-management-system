
import express from "express";

import {
  getMyAppointments,
  getMyServices,
  createMyWalkIn,
} from "../controllers/employeeAppointmentController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireEmployeePermission,
} from "../middleware/employeePermissionMiddleware.js";

const router = express.Router();

// =====================================
// VERIFY EMPLOYEE AUTHENTICATION
// =====================================
router.use(protect);

// =====================================
// GET LOGGED-IN EMPLOYEE APPOINTMENTS
// GET /api/employee-appointments
// =====================================
router.get(
  "/",
  requireEmployeePermission("appointments.view"),
  getMyAppointments
);

// =====================================
// GET ACTIVE SERVICES
// GET /api/employee-appointments/services
// =====================================
router.get(
  "/services",
  requireEmployeePermission("services.view"),
  getMyServices
);

// =====================================
// CREATE EMPLOYEE WALK-IN
// POST /api/employee-appointments/walk-in
// =====================================
router.post(
  "/walk-in",
  requireEmployeePermission("appointments.create"),
  createMyWalkIn
);

export default router;
