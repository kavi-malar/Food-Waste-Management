const mongoose = require("mongoose");
const leaveReportSchema = new mongoose.Schema({
    student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    meal_type: {
        type: String,
        enum: ["breakfast", "lunch", "dinner"],
        required: true
    }
});

module.exports = mongoose.model("LeaveReport", leaveReportSchema);