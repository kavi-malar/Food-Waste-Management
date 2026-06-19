// routes/cronRoutes.js
// NEW FILE — exposes cron health/status and a manual trigger for testing,
// per Change 1 requirements. Does not touch authentication; reuses existing
// auth + authorize("admin") middleware exactly like every other admin route.
const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middleware/authMiddleware");
const { runMarkNoShows, cronState } = require("../utils/autoNoShowJob");

// GET /cron/status
// Returns whether the scheduler is active and when it last ran.
router.get("/status", auth, authorize("admin"), (req, res) => {
  res.json({
    cronRunning: cronState.running,
    lastRun: cronState.lastRun ? cronState.lastRun.toISOString() : "",
    lastMeal: cronState.lastMeal || "",
    // next scheduled run isn't tracked by node-cron itself; report the fixed
    // production schedule so the admin can see what to expect
    nextRun: "Breakfast 10:16, Lunch 14:01, Dinner 21:31 (Asia/Kolkata)",
  });
});

// POST /cron/test-run
// Body: { meal_type: "breakfast" | "lunch" | "dinner", force?: boolean }
// Manually triggers the same no-show logic the scheduler runs, for testing.
// force=true bypasses the once-per-day dedup check (use only for verification).
router.post("/test-run", auth, authorize("admin"), async (req, res) => {
  try {
    const { meal_type, force } = req.body;
    if (!["breakfast", "lunch", "dinner"].includes(meal_type)) {
      return res.status(400).json({ message: "meal_type must be breakfast, lunch, or dinner" });
    }
    const result = await runMarkNoShows(meal_type, { force: !!force });
    res.json({ message: "Manual cron test executed", ...result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
