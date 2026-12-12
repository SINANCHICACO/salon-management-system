
import express from "express";

import {
  getBranches,
  getBranchById,
  createBranch,
  updateBranch,
  updateBranchStatus,
} from "../controllers/branchController.js";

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

// Get all branches
router.get("/", getBranches);

// Create a branch
router.post("/", createBranch);

// Get a single branch
router.get("/:id", getBranchById);

// Update branch details
router.put("/:id", updateBranch);

// Activate or deactivate a branch
router.patch("/:id/status", updateBranchStatus);

export default router;
