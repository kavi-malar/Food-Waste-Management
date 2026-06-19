const express = require("express");
const router = express.Router();

const leaveController = require("../controllers/leaveController");
const { auth, authorize } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { leaveValidation } = require("../validators/leaveValidator");

// Apply Leave (Student)
router.post(
    "/",
    auth,
    leaveValidation,
    validate,
    leaveController.createLeave
);

// Get All Leaves (Admin)
router.get(
    "/",
    auth,
    authorize("admin"),
    leaveController.getAllLeaves
);

module.exports = router;