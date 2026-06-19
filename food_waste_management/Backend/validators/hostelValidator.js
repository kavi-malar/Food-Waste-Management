const { body } = require("express-validator");
exports.createHostelValidation = [
    body("name")
        .notEmpty()
        .withMessage("Hostel name required"),

    body("resident_counsellor")
        .notEmpty()
        .withMessage("Resident counsellor required"),

    body("capacity")
        .notEmpty()
        .withMessage("Capacity required")
        .isInt({ min: 1 })
        .withMessage("Capacity must be positive number")
        .toInt()
];