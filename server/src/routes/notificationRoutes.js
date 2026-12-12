
import express from "express";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteReadNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All notification routes require authentication
router.use(protect);

// GET /api/notifications
router.get("/", getNotifications);

// GET /api/notifications/unread-count
router.get("/unread-count", getUnreadNotificationCount);

// PATCH /api/notifications/read-all
router.patch("/read-all", markAllNotificationsAsRead);

// DELETE /api/notifications/read
router.delete("/read", deleteReadNotifications);

// PATCH /api/notifications/:id/read
router.patch("/:id/read", markNotificationAsRead);

// DELETE /api/notifications/:id
router.delete("/:id", deleteNotification);

export default router;
