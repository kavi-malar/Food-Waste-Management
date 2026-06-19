// utils/warningNotifier.js
// Saves warning notifications to DB — no external service needed

const Notification = require("../models/Notification");

async function sendWarningNotification({ student, hostel, no_show_count, warning_level }) {
  const emoji =
    warning_level === "red"    ? "⛔" :
    warning_level === "orange" ? "🔶" : "⚠️";

  const action =
    warning_level === "red"
      ? "Fine must be issued immediately."
      : warning_level === "orange"
      ? "Counsel student and inform parents."
      : "Monitor student attendance.";

  try {
    await Notification.create({
      type: "warning",
      warning_level,
      title: `${emoji} ${warning_level.toUpperCase()} — ${student.name}`,
      message: `${student.name} from ${hostel?.name || "unknown hostel"} has ${no_show_count} no-shows. RC: ${hostel?.resident_counsellor || "N/A"}. ${action}`,
      student_name: student.name,
      student_email: student.email,
      hostel_name: hostel?.name || "",
      rc_name: hostel?.resident_counsellor || "",
      no_show_count,
      read: false,
    });
    console.log(`[NOTIFY] Warning saved for ${student.name} — level: ${warning_level}`);
  } catch (err) {
    console.error("[NOTIFY] Failed to save notification:", err.message);
  }
}

module.exports = { sendWarningNotification };