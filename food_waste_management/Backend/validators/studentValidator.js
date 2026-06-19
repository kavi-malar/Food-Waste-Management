const { body, param,query } = require("express-validator");

exports.menuQueryValidation = [
    query("date").isISO8601().withMessage("Valid date required"),
    query("meal_type").isIn(["breakfast", "lunch", "dinner"]).withMessage("Invalid meal type")
];

exports.markAbsentValidation = [
    body("date").isISO8601().withMessage("Valid date required"),
    body("meal_type").isIn(["breakfast", "lunch", "dinner"]).withMessage("Invalid meal type")
];

exports.foodPreferenceValidation = [
    body("date").isISO8601().withMessage("Valid date required"),
    body("meal_type").isIn(["breakfast", "lunch", "dinner"]).withMessage("Invalid meal type"),
    body("not_wanted").isArray({ min: 1 }).withMessage("Provide at least one food item")
];

exports.updateStudentValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid student ID"),

    body("name")
        .optional()
        .notEmpty()
        .withMessage("Name cannot be empty"),

    body("email")
        .optional()
        .isEmail()
        .withMessage("Invalid email"),

    body("mess_fee_balance")
        .optional()
        .isNumeric()
        .withMessage("Mess fee balance must be numeric"),

    body("warning_level")
        .optional()
        .isIn(["none", "warning", "counsellor"])
        .withMessage("Invalid warning level")
];
exports.idValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid student ID")
];