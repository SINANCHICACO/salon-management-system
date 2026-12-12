
import express from "express";

import {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  toggleSupplierStatus,
} from "../controllers/supplierController.js";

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

// Get all suppliers
router.get("/", getSuppliers);

// Get one supplier
router.get("/:id", getSupplierById);

// Create supplier
router.post("/", createSupplier);

// Update supplier
router.put("/:id", updateSupplier);

// Activate / deactivate supplier
router.patch("/:id/toggle-status", toggleSupplierStatus);

export default router;
