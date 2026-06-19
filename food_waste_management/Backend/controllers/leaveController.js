const LeaveReport = require("../models/LeaveReport"); // FIXED: was lowercase 'leaveReport' — crashes on Linux

// Student applies for leave
exports.createLeave = async (req, res) => {
    try {
        const leave = await LeaveReport.create({
            student_id: req.user.id,   // safer than taking from body
            from_date: req.body.from_date,
            to_date: req.body.to_date,
            reason: req.body.reason,
            status: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Leave request submitted",
            data: leave
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin views all leave requests
exports.getAllLeaves = async (req, res) => {
    try {
        const leaves = await LeaveReport.find()
            .populate("student_id", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: leaves.length,
            data: leaves
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};