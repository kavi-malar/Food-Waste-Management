const mongoose = require("mongoose");

const mealStatusSchema = new mongoose.Schema({
    student_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Student"
    },
    date:Date,

    meal_type:{
        type:String,
        enum:["breakfast","lunch","dinner"]
    },

    status:{
        type:String,
        enum:["present","absent","attended","not_reported"],
        default:"present"
    },

    attendance_time:Date
});

module.exports = mongoose.model("MealStatus",mealStatusSchema);