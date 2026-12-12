
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

import {
  getAppointments,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
} from "../controllers/appointmentController.js";

const router = express.Router();

// Authentication and authorization
router.use(protect);
router.use(authorize("salon_owner"));

// Verify selected business
router.use(requireActiveBusiness);

// GET all appointments
router.get("/", getAppointments);

// CREATE appointment
router.post("/", createAppointment);

// UPDATE / RESCHEDULE appointment
router.patch("/:id", updateAppointment);

// UPDATE appointment status
router.patch("/:id/status", updateAppointmentStatus);

// DELETE appointment
router.delete("/:id", deleteAppointment);

export default router;
