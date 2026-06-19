const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middleware/authMiddleware");
const analyticsController=require('../controllers/analyticsController');
const { query } = require("express-validator");
const { validate } = require("../middleware/validateMiddleware");

router.get("/not-reported",auth,authorize("admin"),analyticsController.notReportedStudents);

// GET /analytics/daily-waste
router.get("/daily-waste", auth, authorize("admin"), analyticsController.getdailywaste);
router.get(
    "/meal-count",
    auth,
    authorize("admin"),
    [
        query("date").isISO8601().withMessage("Valid date required"),
        query("meal_type").isIn(["breakfast", "lunch", "dinner"]).withMessage("Invalid meal type")
    ],
    validate,
    analyticsController.getMealCount
);
// GET /analytics/hostel-no-show
router.get("/hostel-no-show", auth, authorize("admin"),analyticsController.gethostelnoshow);


// GET /analytics/top-no-show
router.get("/top-no-show", auth, authorize("admin"),analyticsController.gettopnoshow);


// GET /analytics/attendance-rate
router.get("/attendance-rate", auth, authorize("admin"), analyticsController.getattendancerate);


module.exports = router;