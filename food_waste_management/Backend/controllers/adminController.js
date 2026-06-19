
const Student = require("../models/Student");
const MealStatus= require("../models/MealStatus");

exports.getDashboard= async (req, res) => {
    try {
    
        // FIX: was countDocuments() with no filter — included admin accounts in student count
        const totalStudents = await Student.countDocuments({ role: "student" });

        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        
        const totalConfirmationsToday = await MealStatus.countDocuments({
            date: { $gte: today }
        });

        
        const totalAbsentsToday = await MealStatus.countDocuments({
            status: "absent",
            date: { $gte: today }
        });

        
        // FIX: was querying old enum values ["warning","counsellor"] — model now uses ["yellow","orange","red"]
        const warningStudents = await Student.countDocuments({
            warning_level: { $in: ["yellow", "orange", "red"] }
        });

        const topNoShowStudents = await Student.find()
    .sort({ no_show_count: -1 })
    .limit(5)
    .select("name no_show_count warning_level");

        res.json({
            totalStudents,
            totalConfirmationsToday,
            totalAbsentsToday,
            warningStudents,
            topNoShowStudents
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

