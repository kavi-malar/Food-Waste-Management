const { body } = require("express-validator");

exports.menuValidation = [
    body("date")
        .isISO8601()
        .withMessage("Valid date required"),

    body("meal_type")
        .isIn(["breakfast", "lunch", "dinner"])
        .withMessage("Invalid meal type"),

    body("items")
        .isArray({ min: 1 })
        .withMessage("Menu items must be an array")
];