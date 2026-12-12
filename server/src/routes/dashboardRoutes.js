import express from "express";

import { getDashboard } from "../controllers/dashboardController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";
import { requireActiveBusiness } from "../middleware/activeBusinessMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

router.get("/", getDashboard);

export default router;