const mongoose = require("mongoose");

const hostelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    resident_counsellor: { type: String, required: true },
    capacity:{type:Number,required:true}
});

module.exports = mongoose.model("Hostel", hostelSchema);