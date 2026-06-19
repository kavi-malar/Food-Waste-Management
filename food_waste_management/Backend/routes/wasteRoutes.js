const express = require("express");
const router = express.Router();

const wasteController = require("../controllers/wasteController");
const { auth, authorize } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { wasteValidation } = require("../validators/wasteValidator");
const { addClient } = require("../utils/ngoNotifier");

// ── SSE stream for live NGO alerts ──
// IMPORTANT: this route must be BEFORE any /:id routes
router.get("/alerts/stream", auth, authorize("admin"), (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*"); // allow CORS for SSE
  res.flushHeaders(); // flush headers immediately so browser knows stream started
  // send a heartbeat so frontend knows connection is alive
  res.write(`data: ${JSON.stringify({ type: "CONNECTED", message: "NGO alert stream connected" })}\n\n`);
  // keep connection alive with a heartbeat every 30s
  const heartbeat = setInterval(() => {
    res.write(`data: ${JSON.stringify({ type: "HEARTBEAT" })}\n\n`);
  }, 30000);
  // clean up on disconnect
  req.on("close", () => {
    clearInterval(heartbeat);
  });
  addClient(res);
});

// Create Waste Record (Admin)
router.post(
  "/",
  auth,
  authorize("admin"),
  wasteValidation,
  validate,
  wasteController.createWasteRecord
);

// Get All Waste Records
router.get(
  "/",
  auth,
  authorize("admin"),
  wasteController.getAllWasteRecords
);

module.exports = router;