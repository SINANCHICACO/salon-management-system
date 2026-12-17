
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
  getMyEmployeeProfile,
} from "../controllers/employeeController.js";

const router = express.Router();

// =====================================
// EMPLOYEE - OWN PROFILE
// =====================================

router.get(
  "/me",
  protect,
  authorize("employee"),
  getMyEmployeeProfile
);

// =====================================
// OWNER - EMPLOYEE MANAGEMENT
// =====================================

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

router.get("/", getEmployees);
router.post("/", createEmployee);
router.patch("/:id", updateEmployee);
router.patch("/:id/status", updateEmployeeStatus);

export default router;
