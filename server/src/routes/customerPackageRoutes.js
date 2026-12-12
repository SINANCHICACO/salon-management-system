
import express from "express";

import {
  getCustomerPackages,
  getCustomerPackageById,
  createCustomerPackage,
  useCustomerPackageVisit,
  updateCustomerPackageStatus,
  updateCustomerPackagePaymentStatus,
} from "../controllers/customerPackageController.js";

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

// Get all customer packages
router.get("/", getCustomerPackages);

// Purchase a package for a customer
router.post("/", createCustomerPackage);

// Get one customer package
router.get("/:id", getCustomerPackageById);

// Deduct one package visit
router.patch("/:id/use", useCustomerPackageVisit);

// Update package status
router.patch("/:id/status", updateCustomerPackageStatus);

// Update package payment status
router.patch("/:id/payment", updateCustomerPackagePaymentStatus);

export default router;
