const express = require("express");
const router = express.Router();

const hostelController = require("../controllers/hostelController");
const { auth, authorize } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { createHostelValidation } = require("../validators/hostelValidator");

// Create Hostel (Admin Only)
router.post(
    "/",
    auth,
    authorize("admin"),
    createHostelValidation,
    validate,
    hostelController.createHostel
);

// Get All Hostels
router.get(
    "/",
    auth,
    hostelController.getAllHostels
);

module.exports = router;