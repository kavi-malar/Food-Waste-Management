const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name:String,
    email:{type:String,unique:true},
    password:String,
    role:{
        type:String,
        enum:["student","admin"],
        default:"student"
    },
    hostel_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Hostel"
    },
    no_show_count:{type:Number,default:0},
    not_reported_count:{type:Number,default:0},
    warning_level:{
        type:String,
        enum:["none","yellow","orange","red"], // FIX: aligned with values written by mark-no-shows route
        default:"none"
    }
});

module.exports = mongoose.model("Student",studentSchema);