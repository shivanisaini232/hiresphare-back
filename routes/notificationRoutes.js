
const express = require("express");
const router = express.Router();

// Import Notification Controller
const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} = require("../Controllers/notificationController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");

// Get logged-in user's notifications
router.get("/", protect, getMyNotifications);

// Mark one notification as read
router.put("/:id/read", protect, markAsRead);

// Mark all notifications as read
router.put("/read-all", protect, markAllAsRead);

// Delete a notification
router.delete("/:id", protect, deleteNotification);

module.exports = router;
