
import express from "express";

import { protect, authorize } from "../middleware/authMiddleware.js";

import {
  getBusinessRequests,
  approveBusiness,
  rejectBusiness,
  getAllBusinesses,
  getBusinessDetails,
  suspendBusiness,
  reactivateBusiness,
} from "../controllers/adminBusinessController.js";

import { getAdminDashboardStats } from "../controllers/adminDashboardController.js";

import {
  getAllOwners,
  createOwner,
  updateOwner,
  updateOwnerStatus,
  deleteOwner,
} from "../controllers/adminOwnerController.js";

import {
  getAllPlans,
  createPlan,
  updatePlan,
  togglePlanStatus,
  deletePlan,
} from "../controllers/adminPlanController.js";

import {
  getAllSubscriptions,
  createSubscription,
  getSubscriptionDetails,
  updateSubscription,
  renewSubscription,
  deleteSubscription,
} from "../controllers/adminSubscriptionController.js";

import {
  getAllPayments,
  createPayment,
  getPaymentDetails,
  updatePayment,
} from "../controllers/adminPaymentController.js";

import {
  getAllSupportTickets,
  getSupportTicketDetails,
  createSupportTicket,
  updateSupportTicket,
  addSupportReply,
} from "../controllers/adminSupportController.js";

import {
  getAllActivityLogs,
} from "../controllers/adminActivityController.js";


const router = express.Router();

// =====================================
// SUPER ADMIN AUTHORIZATION
// =====================================

router.use(protect);
router.use(authorize("super_admin"));

// =====================================
// DASHBOARD
// =====================================

router.get("/dashboard", getAdminDashboardStats);

// =====================================
// OWNERS
// =====================================

router.get("/owners", getAllOwners);
router.post("/owners", createOwner);
router.patch("/owners/:id", updateOwner);
router.patch("/owners/:id/status", updateOwnerStatus);
router.delete("/owners/:id", deleteOwner);

// =====================================
// BUSINESS REQUESTS
// =====================================

router.get("/business-requests", getBusinessRequests);
router.patch("/business-requests/:id/approve", approveBusiness);
router.patch("/business-requests/:id/reject", rejectBusiness);

// =====================================
// BUSINESS MANAGEMENT
// =====================================

router.get("/businesses", getAllBusinesses);
router.get("/businesses/:id", getBusinessDetails);
router.patch("/businesses/:id/suspend", suspendBusiness);
router.patch("/businesses/:id/reactivate", reactivateBusiness);

// =====================================
// SUBSCRIPTION PLANS
// =====================================

router.get("/plans", getAllPlans);
router.post("/plans", createPlan);
router.patch("/plans/:id", updatePlan);
router.patch("/plans/:id/toggle-status", togglePlanStatus);
router.delete("/plans/:id", deletePlan);
// =====================================
// SUBSCRIPTIONS
// =====================================

router.get("/subscriptions", getAllSubscriptions);
router.post("/subscriptions", createSubscription);
router.get("/subscriptions/:id", getSubscriptionDetails);
router.patch("/subscriptions/:id", updateSubscription);
router.patch("/subscriptions/:id/renew", renewSubscription);
router.patch("/subscriptions/:id/renew", renewSubscription);

// =====================================
// PAYMENTS
// =====================================

router.get("/payments", getAllPayments);
router.post("/payments", createPayment);
router.get("/payments/:id", getPaymentDetails);
router.patch("/payments/:id", updatePayment);

// =====================================
// ACTIVITY LOGS
// =====================================

router.get("/activity-logs", getAllActivityLogs);

// =====================================
// SUPPORT TICKETS
// =====================================

router.get("/support", getAllSupportTickets);
router.post("/support", createSupportTicket);
router.get("/support/:id", getSupportTicketDetails);
router.patch("/support/:id", updateSupportTicket);
router.post("/support/:id/replies", addSupportReply);

export default router;
