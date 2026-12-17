import express from "express";

import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  getInvoiceSummary,
  getBillableAppointments,
} from "../controllers/invoiceController.js";
import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requireActiveBusiness,
} from "../middleware/activeBusinessMiddleware.js";

import {
  requireEmployeePermission,
} from "../middleware/employeePermissionMiddleware.js";

const router = express.Router();

// =====================================
// EMPLOYEE INVOICE APIs
// =====================================

// View invoice summary
router.get(
  "/employee/summary",
  protect,
  authorize("employee"),
  requireEmployeePermission("billing.view"),
  getInvoiceSummary
);

// View all invoices
router.get(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("billing.view"),
  getInvoices
);

router.get(
  "/employee/billable-appointments",
  protect,
  authorize("employee"),
  requireEmployeePermission("billing.view"),
  getBillableAppointments
);

// View single invoice
router.get(
  "/employee/:id",
  protect,
  authorize("employee"),
  requireEmployeePermission("billing.view"),
  getInvoiceById
);

// Create invoice
router.post(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("billing.create"),
  createInvoice
);

// =====================================
// SALON OWNER INVOICE APIs
// EXISTING ROUTES PRESERVED
// =====================================

// Authentication and active business protection
router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);
router.get("/billable-appointments", getBillableAppointments);
// Invoice routes
router.get("/summary", getInvoiceSummary);
router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.post("/", createInvoice);

export default router;