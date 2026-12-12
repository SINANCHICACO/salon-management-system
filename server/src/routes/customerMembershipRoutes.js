
import express from "express";

import {
  getCustomerMemberships,
  getCustomerMembershipById,
  createCustomerMembership,
  updateCustomerMembershipStatus,
  updateMembershipPaymentStatus,
} from "../controllers/customerMembershipController.js";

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

// Get all customer memberships
router.get("/", getCustomerMemberships);

// Create a customer membership
router.post("/", createCustomerMembership);

// Get one customer membership
router.get("/:id", getCustomerMembershipById);

// Update membership status
router.patch("/:id/status", updateCustomerMembershipStatus);

// Update payment status
router.patch("/:id/payment", updateMembershipPaymentStatus);

export default router;
