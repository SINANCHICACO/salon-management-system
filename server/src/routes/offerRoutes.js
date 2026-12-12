
import express from "express";

import {
  getOffers,
  getOfferById,
  createOffer,
  updateOffer,
  updateOfferStatus,
  deleteOffer,
} from "../controllers/offerController.js";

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

// GET all offers
router.get("/", getOffers);

// GET one offer
router.get("/:id", getOfferById);

// CREATE offer
router.post("/", createOffer);

// UPDATE offer
router.put("/:id", updateOffer);

// ACTIVATE / DEACTIVATE offer
router.patch("/:id/status", updateOfferStatus);

// DELETE offer
router.delete("/:id", deleteOffer);

export default router;
