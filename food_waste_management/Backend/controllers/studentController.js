const Student = require("../models/Student");
const MealStatus = require("../models/MealStatus");
const FoodPreference = require("../models/FoodPreference");
const Menu = require("../models/Menu");

// 1️⃣ Get menu for a student by date and meal_type
exports.getMenuByDate = async (req, res) => {
    try {
        const { date, meal_type } = req.query;

        if (!date || !meal_type) return res.status(400).json({ message: "Date and meal_type required" });

        const menu = await Menu.findOne({ date: new Date(date), meal_type });
        if (!menu) return res.status(404).json({ message: "Menu not found" });

        res.json(menu);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2️⃣ Student marks absent for a meal
exports.markAbsent = async (req, res) => {
    try {
        const { date, meal_type } = req.body;

        if (!date || !meal_type) return res.status(400).json({ message: "Date and meal_type required" });

        const status = await MealStatus.findOneAndUpdate(
            { student_id: req.user.id, date: new Date(date), meal_type },
            { status: "absent", updatedAt: new Date() },
            { upsert: true, new: true }
        );

        res.json({ message: "Marked absent successfully", status });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.selectFoodNotWanted = async (req, res) => {
  try {

    const { date, meal_type, not_wanted } = req.body;

    const pref = await FoodPreference.findOneAndUpdate(
      {
        student_id: req.user.id,
        date,
        meal_type
      },
      {
        $addToSet: { not_wanted: { $each: not_wanted } }
      },
      {
        upsert: true,
        returnDocument: "after"
      }
    );

    res.json({
      message: "Food preference updated",
      data: pref
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.foodPreference = async(req,res)=>{

    try{

        const pref = await FoodPreference.create({

        student_id:req.user.id,
        date:req.body.date,
        meal_type:req.body.meal_type,
        not_wanted:req.body.not_wanted

        });

        res.json(pref);

    }catch(error){

        res.status(500).json({error:error.message});

    }

};


exports.getAllStudents = async (req, res) => {
  try {

    const students = await Student.find({ role: "student" })
      .select("-password");

    res.json(students);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

exports.updateStudent = async (req, res) => {
    try {
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedStudent)
            return res.status(404).json({ message: "Student not found" });

        res.json(updatedStudent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};