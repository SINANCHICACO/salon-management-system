
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";


import {
  getServices,
  createService,
  updateService,
  updateServiceStatus,
} from "../controllers/serviceController.js";

const router = express.Router();

// Authentication and authorization
router.use(protect);
router.use(authorize("salon_owner"));

// Verify selected business
router.use(requireActiveBusiness);


// Service routes
router.get("/", getServices);

router.post("/", createService);

router.patch("/:id", updateService);

router.patch("/:id/status", updateServiceStatus);

export default router;
