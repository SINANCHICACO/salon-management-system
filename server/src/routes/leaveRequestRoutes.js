
import express from "express";

import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequestStatus,
} from "../controllers/leaveRequestController.js";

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


// Get all leave requests
router.get("/", getLeaveRequests);

// Create a leave request
router.post("/", createLeaveRequest);

// Approve or reject a leave request
router.patch("/:id/status", updateLeaveRequestStatus);

export default router;
