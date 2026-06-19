const MealStatus=require("../models/MealStatus");

exports.markAttendance=async(req,res)=>{

const record=await MealStatus.findById(req.params.id);

if(!record) return res.status(404).json({message:"Not found"});

record.status="attended";
record.attendance_time=new Date();

await record.save();

res.json({message:"Attendance marked"});

};