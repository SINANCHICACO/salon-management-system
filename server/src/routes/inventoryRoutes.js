
import express from "express";

import {
  getInventory,
  getInventoryById,
  createInventory,
  updateInventory,
  adjustInventoryStock,
  deleteInventory,
} from "../controllers/inventoryController.js";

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


// GET all inventory products
router.get("/", getInventory);

// GET a single inventory product
router.get("/:id", getInventoryById);

// CREATE a new inventory product
router.post("/", createInventory);

// UPDATE product details
router.put("/:id", updateInventory);

// ADJUST stock quantity
router.patch("/:id/stock", adjustInventoryStock);

// DELETE an inventory product
router.delete("/:id", deleteInventory);

export default router;
