const cron = require("node-cron");
const MealStatus = require("../models/MealStatus");
const Student = require("../models/Student");
const CronLog = require("../models/CronLog"); // NEW: used for duplicate-run protection
const { sendWarningNotification } = require("./warningNotifier");

// In-memory state for GET /cron/status. Reset on server restart — that's fine,
// since CronLog (DB-backed) is the actual source of truth for dedup, not this.
const cronState = {
  running: true,
  lastRun: null,
  lastMeal: null,
};

function todayStr(d = new Date()) {
  // YYYY-MM-DD in IST, used as the dedup key
  return new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Core no-show logic — identical to the original manual route in studentRoutes.js
// (POST /students/mark-no-shows), so behavior is unchanged whether triggered by
// cron, the admin button, or the new manual test endpoint.
async function runMarkNoShows(meal_type, options) {
  const force = !!(options && options.force);
  const runDate = todayStr();
  const jobName = `no-show-${meal_type}`;

  console.log(`[CRON] ${capitalize(meal_type)} processing started`);

  // ── Duplicate-run protection ──
  // Skip if this meal/day combination has already been processed today,
  // unless explicitly forced (used by the manual test endpoint).
  if (!force) {
    const existing = await CronLog.findOne({ job_name: jobName, run_date: runDate });
    if (existing) {
      console.log(`[CRON] ${capitalize(meal_type)} already processed today at ${existing.ran_at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} — skipping duplicate run`);
      return { skipped: true, reason: "already_processed_today" };
    }
  }

  try {
    const today = new Date();
    const start = new Date(today); start.setHours(0, 0, 0, 0);
    const end = new Date(today); end.setHours(23, 59, 59, 999);

    // Students who marked absent themselves
    const absentIds = await MealStatus
      .find({ date: { $gte: start, $lte: end }, meal_type, status: "absent" })
      .distinct("student_id");

    // Students whose tokens were verified at the counter (attended)
    const attendedIds = await MealStatus
      .find({ date: { $gte: start, $lte: end }, meal_type, status: "attended" })
      .distinct("student_id");

    // Everyone else = no-show
    const excludedIds = [...absentIds.map(String), ...attendedIds.map(String)];

    const noShowStudents = await Student.find({
      role: "student",
      _id: { $nin: excludedIds },
    }).populate("hostel_id");

    console.log(`[CRON] Students scanned: ${noShowStudents.length + excludedIds.length}`);

    let markedAbsent = 0;

    for (const student of noShowStudents) {
      const newCount = (student.no_show_count || 0) + 1;

      let warning_level = "none";
      if (newCount >= 6) warning_level = "red";
      else if (newCount >= 3) warning_level = "orange";
      else if (newCount >= 1) warning_level = "yellow";

      await Student.findByIdAndUpdate(student._id, {
        no_show_count: newCount,
        warning_level,
      });

      // Save attendance status for this meal (gives this no-show an explicit
      // MealStatus record for the day, consistent with attended/absent records)
      await MealStatus.findOneAndUpdate(
        { student_id: student._id, date: { $gte: start, $lte: end }, meal_type },
        { student_id: student._id, date: today, meal_type, status: "absent" },
        { upsert: true }
      );

      const shouldWarn = newCount === 3 || newCount === 6 || newCount % 5 === 0;
      if (shouldWarn && student.hostel_id) {
        await sendWarningNotification({
          student: { name: student.name, email: student.email },
          hostel: student.hostel_id,
          no_show_count: newCount,
          warning_level,
        });
      }

      markedAbsent++;
    }

    console.log(`[CRON] Marked absent: ${markedAbsent}`);
    console.log(`[CRON] Finished`);

    // Record this run so it can't be duplicated today
    await CronLog.findOneAndUpdate(
      { job_name: jobName, run_date: runDate },
      {
        job_name: jobName,
        run_date: runDate,
        students_scanned: noShowStudents.length + excludedIds.length,
        marked_absent: markedAbsent,
        ran_at: new Date(),
      },
      { upsert: true }
    );

    cronState.lastRun = new Date();
    cronState.lastMeal = meal_type;

    return { skipped: false, scanned: noShowStudents.length + excludedIds.length, markedAbsent };
  } catch (err) {
    console.error(`[CRON] ${capitalize(meal_type)} job failed:`, err.message);
    throw err;
  }
}

// ── PRODUCTION SCHEDULE (IST) ──
// Breakfast verification closes 10:15 AM -> process at 10:16 AM
// Lunch verification closes 2:00 PM      -> process at 2:01 PM
// Dinner verification closes 9:30 PM     -> process at 9:31 PM
cron.schedule("16 10 * * *", function () { runMarkNoShows("breakfast"); }, { timezone: "Asia/Kolkata" });
cron.schedule("1 14 * * *", function () { runMarkNoShows("lunch"); }, { timezone: "Asia/Kolkata" });
cron.schedule("31 21 * * *", function () { runMarkNoShows("dinner"); }, { timezone: "Asia/Kolkata" });

console.log("[AUTO-NO-SHOW] Scheduler initialized (breakfast 10:16, lunch 14:01, dinner 21:31 IST)");

module.exports = { runMarkNoShows, cronState };
