const cron = require("node-cron");
const MealStatus = require("../models/MealStatus");
const Student = require("../models/Student");
const { sendWarningNotification } = require("./warningNotifier");

// FIX (Issue 3): previous version found MealStatus records but the for-loop body
// was empty — it did nothing. This replicates the exact logic that already existed
// in the manual "POST /students/mark-no-shows" route (studentRoutes.js), so behavior
// is identical whether triggered by the admin button or by this scheduler.
async function runMarkNoShows(meal_type) {
    try {
        const today = new Date();
        const start = new Date(today); start.setHours(0, 0, 0, 0);
        const end   = new Date(today); end.setHours(23, 59, 59, 999);

        // Students who marked absent themselves
        const absentIds = await MealStatus
            .find({ date: { $gte: start, $lte: end }, meal_type, status: "absent" })
            .distinct("student_id");

        // Students whose tokens were verified at counter (attended)
        const attendedIds = await MealStatus
            .find({ date: { $gte: start, $lte: end }, meal_type, status: "attended" })
            .distinct("student_id");

        // Everyone else = no-show
        const excludedIds = [...absentIds.map(String), ...attendedIds.map(String)];

        const noShowStudents = await Student.find({
            role: "student",
            _id: { $nin: excludedIds }
        }).populate("hostel_id");

        let updatedCount = 0;

        for (const student of noShowStudents) {
            const newCount = (student.no_show_count || 0) + 1;

            let warning_level = "none";
            if (newCount >= 6)      warning_level = "red";
            else if (newCount >= 3) warning_level = "orange";
            else if (newCount >= 1) warning_level = "yellow";

            await Student.findByIdAndUpdate(student._id, {
                no_show_count: newCount,
                warning_level,
            });

            const shouldWarn = newCount === 3 || newCount === 6 || newCount % 5 === 0;
            if (shouldWarn && student.hostel_id) {
                await sendWarningNotification({
                    student: { name: student.name, email: student.email },
                    hostel: student.hostel_id,
                    no_show_count: newCount,
                    warning_level,
                });
            }

            updatedCount++;
        }

        console.log(`[AUTO-NO-SHOW] ${meal_type} — processed ${updatedCount} no-show(s) at ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`);
    } catch (err) {
        console.error(`[AUTO-NO-SHOW] ${meal_type} job failed:`, err.message);
    }
}

// PRODUCTION SCHEDULE — runs shortly after each meal service ends (IST)
// breakfast ends ~10:00 AM -> run 10:30 AM
// lunch     ends ~2:30 PM  -> run 3:00 PM
// dinner    ends ~9:30 PM  -> run 10:00 PM
// Adjust these times to match actual mess timings if they differ.
cron.schedule("30 10 * * *", () => runMarkNoShows("breakfast"), { timezone: "Asia/Kolkata" });
cron.schedule("0 15 * * *",  () => runMarkNoShows("lunch"),     { timezone: "Asia/Kolkata" });
cron.schedule("0 22 * * *",  () => runMarkNoShows("dinner"),    { timezone: "Asia/Kolkata" });

console.log("[AUTO-NO-SHOW] Scheduler initialized (breakfast 10:30, lunch 15:00, dinner 22:00 IST)");

module.exports = { runMarkNoShows };
