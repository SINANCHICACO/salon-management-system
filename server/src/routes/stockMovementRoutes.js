
import express from "express";

import {
  getStockMovements,
  getProductStockMovements,
} from "../controllers/stockMovementController.js";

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


// All stock movement history
router.get("/", getStockMovements);

// Stock movement history for a particular product
router.get("/product/:id", getProductStockMovements);

export default router;
