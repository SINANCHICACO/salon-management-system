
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
  getServices,
  createService,
  updateService,
  updateServiceStatus,
  uploadServiceImage,
} from "../controllers/serviceController.js";

import settingsImageUpload from "../middleware/settingsImageUpload.js";

const router = express.Router();

// =====================================
// EMPLOYEE SERVICE ROUTES
// =====================================

// Get all services
router.get(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("services.view"),
  getServices
);

// Create service
router.post(
  "/employee",
  protect,
  authorize("employee"),
  requireEmployeePermission("services.create"),
  createService
);

// Upload service image
router.post(
  "/employee/:id/image",
  protect,
  authorize("employee"),
  requireEmployeePermission("services.upload"),
  settingsImageUpload.single("image"),
  uploadServiceImage
);

// Update service
router.patch(
  "/employee/:id",
  protect,
  authorize("employee"),
  requireEmployeePermission("services.update"),
  updateService
);

// Activate or deactivate service
router.patch(
  "/employee/:id/status",
  protect,
  authorize("employee"),
  requireEmployeePermission("services.status"),
  updateServiceStatus
);

// =====================================
// EXISTING OWNER ROUTES
// PRESERVED
// =====================================

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// Get all services
router.get("/", getServices);

// Create a new service
router.post("/", createService);

// Upload service image
router.post(
  "/:id/image",
  settingsImageUpload.single("image"),
  uploadServiceImage
);

// Update service
router.patch("/:id", updateService);

// Activate or deactivate service
router.patch("/:id/status", updateServiceStatus);

export default router;
