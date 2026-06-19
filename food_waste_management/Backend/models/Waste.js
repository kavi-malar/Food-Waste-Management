// models/Waste.js — add food_name field
// Find your existing Waste model and add food_name like below

const mongoose = require("mongoose");

const wasteSchema = new mongoose.Schema({
  date:            { type: Date, required: true },
  meal_type:       { type: String, required: true, enum: ["breakfast", "lunch", "dinner"] },
  food_name:       { type: String, default: "Unknown" }, // ← ADD THIS LINE
  prepared_qty:    { type: Number, required: true },
  consumed_qty:    { type: Number, required: true },
  waste_percentage:{ type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Waste", wasteSchema);