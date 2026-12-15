
import express from "express";

import {
  getSettings,
  updateSettings,
  uploadSettingsImage,
} from "../controllers/settingsController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";
import { requireActiveBusiness } from "../middleware/activeBusinessMiddleware.js";
import settingsImageUpload from "../middleware/settingsImageUpload.js";

const router = express.Router();

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get settings
router.get("/", getSettings);

// Save settings
router.put("/", updateSettings);

// Upload salon logo or website cover image
router.post(
  "/images/:type",
  settingsImageUpload.single("image"),
  uploadSettingsImage
);

export default router;
