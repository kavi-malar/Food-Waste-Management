const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middleware/authMiddleware");
const adminController=require('../controllers/adminController');

router.get("/dashboard", auth, authorize("admin"), adminController.getDashboard);


module.exports = router;