import express from "express";
import authMiddleware from "../middlewares/auth.js";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

// Protect all routes
router.use(authMiddleware);

// Routes
router.get("/", getNotifications);

router.put("/read-all", markAllNotificationsRead);

router.put("/:id/read", markNotificationRead);

router.delete("/:id", deleteNotification);

export default router;