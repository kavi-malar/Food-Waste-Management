const { body } = require("express-validator");

exports.leaveValidation = [
    body("student_id")
        .isMongoId()
        .withMessage("Invalid student ID"),

    body("from_date")
        .isISO8601()
        .withMessage("Valid from date required"),

    body("to_date")
        .isISO8601()
        .withMessage("Valid to date required"),

    body("reason")
        .notEmpty()
        .withMessage("Reason is required")
];