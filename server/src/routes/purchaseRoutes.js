
import express from "express";

import {
  getPurchases,
  getPurchaseById,
  createPurchase,
  receivePurchase,
  recordPurchasePayment,
} from "../controllers/purchaseController.js";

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


// Get purchases
router.get("/", getPurchases);

// Get one purchase
router.get("/:id", getPurchaseById);

// Create purchase
router.post("/", createPurchase);

// Receive purchase and update inventory
router.patch("/:id/receive", receivePurchase);

// Record supplier payment
router.patch("/:id/payment", recordPurchasePayment);

export default router;
