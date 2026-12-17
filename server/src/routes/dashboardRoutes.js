import express from "express";

import {
  getDashboard,
  getOverallDashboard,
} from "../controllers/dashboardController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import { requireActiveBusiness } from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("salon_owner"));

// Overall route must come BEFORE requireActiveBusiness.
router.get("/overall", getOverallDashboard);

// Individual salon dashboard still requires a selected business.
router.use(requireActiveBusiness);
router.get("/", getDashboard);

export default router;