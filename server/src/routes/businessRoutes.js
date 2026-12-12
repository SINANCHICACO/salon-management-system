
import express from "express";

import {
  registerBusiness,
  getMyBusinesses,
  dismissBusinessCard,
} from "../controllers/businessController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only logged-in Salon Owners can use these routes
router.use(protect, authorize("salon_owner"));

// Submit a new business registration request
router.post("/", registerBusiness);

// Get businesses belonging to the logged-in owner
router.get("/my-businesses", getMyBusinesses);

// Dismiss a pending business card from owner dashboard
router.patch("/:id/dismiss", dismissBusinessCard);

export default router;
