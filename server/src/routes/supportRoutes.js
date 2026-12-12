
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import { requireActiveBusiness } from "../middleware/activeBusinessMiddleware.js";

import {
  getMySupportTickets,
  createMySupportTicket,
  getMySupportTicketDetails,
  addMySupportReply,
} from "../controllers/supportController.js";

const router = express.Router();

// ==========================================
// SALON OWNER AUTHENTICATION
// ==========================================

router.use(protect);
router.use(authorize("salon_owner"));
router.use(requireActiveBusiness);

// ==========================================
// SUPPORT TICKETS
// ==========================================

// Get tickets belonging to active salon
router.get("/", getMySupportTickets);

// Create a support ticket
router.post("/", createMySupportTicket);

// Get individual ticket
router.get("/:id", getMySupportTicketDetails);

// Reply to a ticket
router.post("/:id/replies", addMySupportReply);

export default router;
