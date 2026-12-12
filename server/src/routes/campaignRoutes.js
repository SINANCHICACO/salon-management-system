
import express from "express";

import {
  getCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  updateCampaignStatus,
  deleteCampaign,
} from "../controllers/campaignController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

// Authentication and business access
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Campaign CRUD
router.get("/", getCampaigns);
router.get("/:id", getCampaignById);
router.post("/", createCampaign);
router.put("/:id", updateCampaign);
router.patch("/:id/status", updateCampaignStatus);
router.delete("/:id", deleteCampaign);

export default router;
