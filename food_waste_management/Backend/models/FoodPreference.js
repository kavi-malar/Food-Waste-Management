const mongoose = require("mongoose");

const foodPreferenceSchema = new mongoose.Schema({

student_id:{
type:mongoose.Schema.Types.ObjectId,
ref:"Student"
},

date:Date,

meal_type:{
type:String,
enum:["breakfast","lunch","dinner"]
},

not_wanted:[String]

});

module.exports=mongoose.model("FoodPreference",foodPreferenceSchema);