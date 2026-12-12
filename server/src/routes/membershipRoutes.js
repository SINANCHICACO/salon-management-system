
import express from "express";

import {
  getMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  updateMembershipPlanStatus,
  deleteMembershipPlan,

  getServicePackagePlans,
  createServicePackagePlan,
  updateServicePackagePlan,
  updateServicePackagePlanStatus,
  deleteServicePackagePlan,
} from "../controllers/membershipController.js";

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


// --------------------------------------------------
// MEMBERSHIP PLANS
// --------------------------------------------------

router.get("/plans", getMembershipPlans);

router.post("/plans", createMembershipPlan);

router.put("/plans/:id", updateMembershipPlan);

router.patch("/plans/:id/status", updateMembershipPlanStatus);

router.delete("/plans/:id", deleteMembershipPlan);

// --------------------------------------------------
// SERVICE PACKAGE PLANS
// --------------------------------------------------

router.get("/packages", getServicePackagePlans);

router.post("/packages", createServicePackagePlan);

router.put("/packages/:id", updateServicePackagePlan);

router.patch("/packages/:id/status", updateServicePackagePlanStatus);

router.delete("/packages/:id", deleteServicePackagePlan);

export default router;
