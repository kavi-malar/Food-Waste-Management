
const Student = require("../models/Student");
const MealStatus = require("../models/MealStatus");
const FoodPreference = require("../models/FoodPreference");
const Menu = require("../models/Menu");
const Waste = require("../models/Waste"); // FIXED: was missing, caused ReferenceError on /analytics/daily-waste

exports.getMealCount = async (req, res) => {
  try {

    const { date, meal_type } = req.query;

    const mealDate = new Date(date);
    const start = new Date(date);
start.setHours(0,0,0,0);

const end = new Date(date);
end.setHours(23,59,59,999);
    
    const totalStudents = await Student.countDocuments({role:"student"});

    // absent students
    const absentStudents = await MealStatus.countDocuments({
        date: { $gte: start, $lte: end },
      meal_type,
      status: "absent"
    });

    const baseCount = totalStudents - absentStudents;

    // get menu
    const menu = await Menu.findOne({
        date: { $gte: start, $lte: end },
      meal_type
    });

    if (!menu) {
      return res.status(404).json({ message: "Menu not found" });
    }

    // initialize food count
    const foodCount = {};

    menu.items.forEach(item => {
      foodCount[item.name] = baseCount;
    });

    // get unwanted food selections
    const preferences = await FoodPreference.find({
      date: mealDate,
      meal_type
    });

    preferences.forEach(pref => {

      pref.not_wanted.forEach(food => {

        if (foodCount[food] !== undefined) {
          foodCount[food] -= 1;
        }

      });

    });

    res.json({
      totalStudents,
      absentStudents,
      baseCount,
      foodCount
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.notReportedStudents=async(req,res)=>{

const students=await MealStatus.find({status:"not_reported"})
.populate("student_id","name email");

res.json(students);

};
// GET /analytics/daily-waste
exports.getdailywaste = async (req, res) => {
    try {
        const result = await Waste.aggregate([
            {
                $group: {
                    // FIX: group by date-only string (YYYY-MM-DD) so records on the same calendar
                    // day but stored with different timestamps aren't split into separate groups
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                    total_prepared:       { $sum: "$prepared_qty" },
                    total_consumed:       { $sum: "$consumed_qty" },
                    avg_waste_percentage: { $avg: "$waste_percentage" },
                    item_count:           { $sum: 1 }
                }
            },
            { $sort: { _id: -1 } }
        ]);

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /analytics/hostel-no-show
exports.gethostelnoshow=async (req, res) => {
    const result = await Student.aggregate([
        {
            $group: {
                _id: "$hostel_id",
                total_no_shows: { $sum: "$no_show_count" }
            }
        }
    ]);

    res.json(result);
}

// GET /analytics/top-no-show
exports.gettopnoshow=async (req, res) => {
    const result = await Student.find()
        .sort({ no_show_count: -1 })
        .limit(5)
        .select("name email no_show_count warning_level");

    res.json(result);
}

/*const Attendance = require("../models/Attendance");

exports.getTopNoShowStudents = async (req, res) => {
  try {

    const result = await Attendance.aggregate([

      {
        $match: { status: "absent" }
      },

      {
        $group: {
          _id: "$student_id",
          absentCount: { $sum: 1 }
        }
      },

      {
        $sort: { absentCount: -1 }
      },

      {
        $limit: 5
      }

    ]);

    res.json(result);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};*/

// GET /analytics/attendance-rate
// Optional query param: ?date=YYYY-MM-DD  (defaults to today)
exports.getattendancerate = async (req, res) => {
    try {
        // Use provided date or default to today — scopes results to one day
        const targetDate = req.query.date ? new Date(req.query.date) : new Date();
        const start = new Date(targetDate); start.setHours(0, 0, 0, 0);
        const end   = new Date(targetDate); end.setHours(23, 59, 59, 999);

        const result = await MealStatus.aggregate([
            {
                // FIX 1: was missing entirely — was aggregating lifetime records, not a single day
                $match: { date: { $gte: start, $lte: end } }
            },
            {
                $group: {
                    _id: "$meal_type",
                    // FIX 2: total_confirmed = students who were NOT absent (attended or present/not_reported)
                    // Previous: counted every record including absent — wrong denominator
                    total_confirmed: {
                        $sum: { $cond: [{ $ne: ["$status", "absent"] }, 1, 0] }
                    },
                    total_attended: {
                        $sum: { $cond: [{ $eq: ["$status", "attended"] }, 1, 0] }
                    }
                }
            }
        ]);

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
