import express from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";
import { requireActiveBusiness } from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get settings for the active business
router.get("/", getSettings);

// Save settings for the active business
router.put("/", updateSettings);

export default router;