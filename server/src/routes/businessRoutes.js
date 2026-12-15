
import express from "express";

import {
  registerBusiness,
  getMyBusinesses,
  updateBusinessName,
  dismissBusinessCard,
} from "../controllers/businessController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only logged-in Salon Owners can use these routes
router.use(protect, authorize("salon_owner"));

// Register a new business
router.post("/", registerBusiness);

// Get all businesses belonging to the logged-in owner
router.get("/my-businesses", getMyBusinesses);

// Update a business name
router.patch("/:id/name", updateBusinessName);

// Dismiss a pending business card
router.patch("/:id/dismiss", dismissBusinessCard);

export default router;
