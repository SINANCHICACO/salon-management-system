
import express from "express";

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

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
} from "../controllers/customerController.js";

const router = express.Router();

// =====================================
// EMPLOYEE CUSTOMER APIs
// =====================================

// View customers
router.get(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("customers.view"),
  getCustomers
);

// Add customer
router.post(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("customers.create"),
  createCustomer
);

// Edit customer
router.patch(
  "/employee/:id",
  protect,
  authorize("employee"),
  requireEmployeePermission("customers.update"),
  updateCustomer
);

// Activate / Deactivate customer
router.patch(
  "/employee/:id/status",
  protect,
  authorize("employee"),
  requireEmployeePermission("customers.update"),
  updateCustomerStatus
);

// Delete customer
router.delete(
  "/employee/:id",
  protect,
  authorize("employee"),
  requireEmployeePermission("customers.delete"),
  deleteCustomer
);

// =====================================
// SALON OWNER CUSTOMER APIs
// EXISTING ROUTES PRESERVED
// =====================================

// Authentication and authorization
router.use(protect);
router.use(authorize("salon_owner"));

// Verify selected business
router.use(requireActiveBusiness);

// Customer APIs
router.get("/", getCustomers);
router.post("/", createCustomer);
router.patch("/:id", updateCustomer);
router.patch("/:id/status", updateCustomerStatus);
router.delete("/:id", deleteCustomer);

export default router;
