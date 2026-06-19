// routes/notificationRoutes.js
const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const { auth, authorize } = require("../middleware/authMiddleware");

// GET /notifications — get all unread notifications
router.get("/", auth, authorize("admin"), async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ read: false });
    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /notifications/read-all — mark all as read
router.put("/read-all", auth, authorize("admin"), async (req, res) => {
  try {
    await Notification.updateMany({ read: false }, { read: true });
    res.json({ message: "All marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /notifications/:id/read — mark one as read
router.put("/:id/read", auth, authorize("admin"), async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /notifications — clear all
router.delete("/", auth, authorize("admin"), async (req, res) => {
  try {
    await Notification.deleteMany({});
    res.json({ message: "Cleared" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;