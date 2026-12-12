
import express from "express";

import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  getInvoiceSummary,
} from "../controllers/invoiceController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";


const router = express.Router();

// Authentication and active business protection
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);


// Invoice routes
router.get("/summary", getInvoiceSummary);
router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.post("/", createInvoice);

export default router;
