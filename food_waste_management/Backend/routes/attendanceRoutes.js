const express=require("express");

const router=express.Router();

const attendanceController=require("../controllers/attendanceController");

const {auth,authorize}=require("../middleware/authMiddleware");

router.put("/:id",auth,authorize("admin"),attendanceController.markAttendance);

module.exports=router;