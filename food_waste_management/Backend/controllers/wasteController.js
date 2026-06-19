const Waste = require("../models/Waste");
const { notifyNGO } = require("../utils/ngoNotifier"); // destructured import

exports.createWasteRecord = async (req, res) => {
  try {
    const { prepared_qty, consumed_qty, date, meal_type, food_name } = req.body; // FIX: added food_name

    const waste_percentage = ((prepared_qty - consumed_qty) / prepared_qty) * 100;

    const waste = await Waste.create({
      date,
      meal_type,
      food_name: food_name?.trim() || "Unknown", // FIX: persist food_name instead of always defaulting
      prepared_qty,
      consumed_qty,
      waste_percentage,
    });

    // notify NGO if waste exceeds threshold
    const threshold = Number(process.env.WASTE_THRESHOLD) || 30;
    console.log(`[WASTE] waste%: ${waste_percentage.toFixed(1)}, threshold: ${threshold}`);
    if (waste_percentage > threshold) {
      notifyNGO(waste);
    }

    res.json(waste);
  } catch (error) {
    console.error("[WASTE] createWasteRecord error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAllWasteRecords = async (req, res) => {
  try {
    const waste = await Waste.find().sort({ date: -1 });
    res.status(200).json({
      success: true,
      count: waste.length,
      data: waste,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};