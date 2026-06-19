// models/CronLog.js
// NEW FILE — tracks the last successful run of each no-show cron job per meal type.
// Used to prevent duplicate processing if the server restarts or the job is
// triggered manually right after the scheduled run.
const mongoose = require("mongoose");

const cronLogSchema = new mongoose.Schema({
  job_name:   { type: String, required: true },          // e.g. "no-show-breakfast"
  run_date:   { type: String, required: true },           // "YYYY-MM-DD" — one entry per day
  students_scanned: { type: Number, default: 0 },
  marked_absent:    { type: Number, default: 0 },
  ran_at:     { type: Date, default: Date.now },
}, { timestamps: true });

// One run per job per day — enforced at the DB level as a safety net
cronLogSchema.index({ job_name: 1, run_date: 1 }, { unique: true });

module.exports = mongoose.model("CronLog", cronLogSchema);
