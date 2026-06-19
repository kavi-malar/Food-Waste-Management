// models/Notification.js
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  type:             { type: String, default: "warning" },
  warning_level:    { type: String, enum: ["yellow", "orange", "red"], required: true },
  title:            { type: String, required: true },
  message:          { type: String, required: true },
  student_name:     { type: String },
  student_email:    { type: String },
  hostel_name:      { type: String },
  rc_name:          { type: String },
  no_show_count:    { type: Number },
  // NGO alert specific fields
  waste_percentage: { type: Number },
  meal_type:        { type: String },
  prepared_qty:     { type: Number },
  consumed_qty:     { type: Number },
  read:             { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);