
const express = require("express");
const router = express.Router();

const menuController = require("../controllers/menuController");
const { auth, authorize } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { menuValidation } = require("../validators/menuValidator");
router.get("/menu-by-date",auth,menuController.getMenuByDate);
// Create Menu (Admin)
router.post(
    "/",
    auth,
    authorize("admin"),
    menuValidation,
    validate,
    menuController.createMenu
);

// Get All Menus
router.get(
    "/",
    auth,
    menuController.getAllMenus
);

module.exports = router;