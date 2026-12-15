
import express from "express";

import {
  getPublicBusinesses,
  getPublicSalonBySlug,
  getPublicAvailability,
  createPublicBooking,
} from "../controllers/publicController.js";

const router = express.Router();

// Public salon website
router.get("/businesses", getPublicBusinesses);
router.get("/salons/:slug", getPublicSalonBySlug);

// Public online booking
router.get(
  "/salons/:slug/availability",
  getPublicAvailability
);

router.post(
  "/salons/:slug/bookings",
  createPublicBooking
);

export default router;
