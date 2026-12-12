
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

import {
  getEmployeeSchedules,
  saveEmployeeSchedule,
} from "../controllers/employeeScheduleController.js";

const router = express.Router();

// Authentication and salon access
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get all employee schedules
router.get("/", getEmployeeSchedules);

// Create or update an employee schedule
router.put("/:employeeId", saveEmployeeSchedule);

export default router;
