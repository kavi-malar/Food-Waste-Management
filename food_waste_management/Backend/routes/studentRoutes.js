const studentController = require("../controllers/studentController");
const { auth, authorize } = require("../middleware/authMiddleware");
const { idValidation, updateStudentValidation } = require("../validators/studentValidator");
const { validate } = require("../middleware/validateMiddleware");
const Student    = require("../models/Student");
const MealStatus = require("../models/MealStatus");
const Hostel     = require("../models/Hostel");
const { sendWarningNotification } = require("../utils/warningNotifier");

const express = require("express");
const router  = express.Router();

const {
  menuQueryValidation,
  markAbsentValidation,
  foodPreferenceValidation
} = require("../validators/studentValidator");

// ── Student meal routes ──────────────────────────────────────────────

// Get menu for student
router.get(
  "/menu-by-date",
  auth,
  menuQueryValidation,
  validate,
  studentController.getMenuByDate
);

// Mark absent
router.post(
  "/mark-absent",
  auth,
  markAbsentValidation,
  validate,
  studentController.markAbsent
);

// Select unwanted food
router.post(
  "/food-preference",
  auth,
  foodPreferenceValidation,
  validate,
  studentController.selectFoodNotWanted
);

router.post("/absent", auth, studentController.markAbsent);

// ── Admin student management routes ─────────────────────────────────

router.get("/", auth, studentController.getAllStudents);

router.put(
  "/:id",
  auth,
  authorize("admin"),
  updateStudentValidation,
  validate,
  studentController.updateStudent
);

router.delete(
  "/:id",
  auth,
  authorize("admin"),
  idValidation,
  validate,
  studentController.deleteStudent
);

// ── Token verification routes ────────────────────────────────────────

// POST /students/verify-token
// Admin verifies a student's meal token at the counter
router.post("/verify-token", auth, authorize("admin"), async (req, res) => {
  try {
    const { token, date, meal_type } = req.body;
    if (!token) return res.status(400).json({ message: "Token required" });

    // Fetch all students and regenerate their token to find a match
    const students = await Student.find({ role: "student" });

    const matchedStudent = students.find((s) => {
      const uniqueKey = (s._id.toString() + date + meal_type).toUpperCase();
      const code = uniqueKey.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
      const suffix = (code % 9000 + 1000).toString();
      const prefix = meal_type.slice(0, 3).toUpperCase();
      const datePart = date.replace(/-/g, "").slice(4);
      return `${prefix}-${datePart}-${suffix}` === token;
    });

    if (!matchedStudent) {
      return res.status(404).json({ message: "Invalid token — student not found" });
    }

    // Check student didn't mark absent
    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end   = new Date(date); end.setHours(23, 59, 59, 999);

    const absentRecord = await MealStatus.findOne({
      student_id: matchedStudent._id,
      date: { $gte: start, $lte: end },
      meal_type,
      status: "absent"
    });

    if (absentRecord) {
      return res.status(400).json({
        message: `${matchedStudent.name} marked absent — token invalid`
      });
    }

    // Save attendance record to DB immediately
    await MealStatus.findOneAndUpdate(
      {
        student_id: matchedStudent._id,
        date: { $gte: start, $lte: end },
        meal_type
      },
      {
        student_id: matchedStudent._id,
        date: new Date(date),
        meal_type,
        status: "attended",
        attendance_time: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      valid: true,
      student_name: matchedStudent.name,
      student_email: matchedStudent.email,
      student_id: matchedStudent._id,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /students/mark-no-shows
// Finds students who didn't attend and weren't absent → marks as no-show
router.post("/mark-no-shows", auth, authorize("admin"), async (req, res) => {
  try {
    const { date, meal_type } = req.body;

    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end   = new Date(date); end.setHours(23, 59, 59, 999);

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

    const updatedStudents = [];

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

      // Send notification at key thresholds (3, 6, every 5 after)
      const shouldWarn = newCount === 3 || newCount === 6 || newCount % 5 === 0;
      if (shouldWarn && student.hostel_id) {
        await sendWarningNotification({
          student: { name: student.name, email: student.email },
          hostel: student.hostel_id,
          no_show_count: newCount,
          warning_level,
        });
      }

      updatedStudents.push({
        name: student.name,
        email: student.email,
        hostel: student.hostel_id?.name || "Unknown",
        no_show_count: newCount,
        warning_level,
      });
    }

    res.json({ count: updatedStudents.length, no_shows: updatedStudents });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /students/warnings
// Returns all students who have at least 1 no-show
router.get("/warnings", auth, authorize("admin"), async (req, res) => {
  try {
    const warned = await Student.find({
      role: "student",
      no_show_count: { $gt: 0 }
    })
    .populate("hostel_id", "name resident_counsellor")
    .sort({ no_show_count: -1 });

    res.json(warned);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;