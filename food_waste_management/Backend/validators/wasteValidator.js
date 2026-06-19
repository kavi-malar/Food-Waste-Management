const { body } = require("express-validator");

exports.wasteValidation = [
    body("prepared_qty")
        .isNumeric()
        .withMessage("Prepared quantity must be numeric"),

    body("consumed_qty")
        .isNumeric()
        .withMessage("Consumed quantity must be numeric")
        .custom((value, { req }) => {
            if (value > req.body.prepared_qty) {
                throw new Error("Consumed quantity cannot exceed prepared quantity");
            }
            return true;
        })
];