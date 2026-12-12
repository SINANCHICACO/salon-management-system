
import express from "express";

import {
  getAttendance,
  checkInEmployee,
  checkOutEmployee,
  markEmployeeAbsent,
} from "../controllers/employeeAttendanceController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get attendance for a selected date
router.get("/", getAttendance);

// Check in an employee
router.post("/check-in", checkInEmployee);

// Check out an employee
router.post("/check-out", checkOutEmployee);

// Mark an employee absent
router.post("/mark-absent", markEmployeeAbsent);

export default router;
