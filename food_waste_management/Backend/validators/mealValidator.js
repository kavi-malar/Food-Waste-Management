const { body, param } = require("express-validator");

exports.confirmMealValidation = [
    body("date")
        .isISO8601()
        .withMessage("Valid date required"),

    body("meal_type")
        .isIn(["breakfast", "lunch", "dinner"])
        .withMessage("Meal type must be breakfast, lunch or dinner")
];

exports.idValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid ID")
];