
import express from "express";

import {
  getFeedback,
  getFeedbackById,
  updateFeedbackStatus,
  respondToFeedback,
} from "../controllers/feedbackController.js";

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

// Get all feedback
router.get("/", getFeedback);

// Get single feedback
router.get("/:id", getFeedbackById);

// Update feedback status
router.patch("/:id/status", updateFeedbackStatus);

// Add salon response
router.patch("/:id/response", respondToFeedback);

export default router;
