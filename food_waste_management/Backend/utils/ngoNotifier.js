// utils/ngoNotifier.js
const Notification = require("../models/Notification");

let clients = [];

function addClient(res) {
  clients.push(res);
  console.log(`[NGO] Client connected. Total: ${clients.length}`);
  res.on("close", () => {
    clients = clients.filter((c) => c !== res);
    console.log(`[NGO] Client disconnected. Total: ${clients.length}`);
  });
}

async function notifyNGO(data) {
  const wastePercent = Number(data.waste_percentage).toFixed(1);
  const wasted = data.prepared_qty - data.consumed_qty;

  // 1️⃣ Push live alert to NGO Alerts page via SSE
  const payload = JSON.stringify({
    type: "NGO_ALERT",
    message: `High waste detected! ${wastePercent}% waste for ${data.meal_type}`,
    waste_percentage: data.waste_percentage,
    meal_type: data.meal_type,
    prepared_qty: data.prepared_qty,
    consumed_qty: data.consumed_qty,
    date: data.date,
    timestamp: new Date().toISOString(),
  });

  clients.forEach((client) => {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch (e) {
      console.error("[NGO] SSE write failed:", e.message);
    }
  });

  console.log(`[NGO] SSE alert pushed to ${clients.length} client(s)`);

  // 2️⃣ Save to notification bell (same bell as warnings)
  try {
    await Notification.create({
      type: "ngo_alert",
      warning_level: "red",
      title: `🚨 NGO Alert — High Waste Detected`,
      message: `${wastePercent}% waste for ${data.meal_type} — ${wasted} units wasted out of ${data.prepared_qty} prepared. NGO pickup recommended.`,
      student_name: "",
      student_email: "",
      hostel_name: "",
      rc_name: "",
      no_show_count: 0,
      // store extra fields for NGO alerts page display
      waste_percentage: data.waste_percentage,
      meal_type: data.meal_type,
      prepared_qty: data.prepared_qty,
      consumed_qty: data.consumed_qty,
      read: false,
    });
    console.log(`[NGO] Notification saved to bell`);
  } catch (err) {
    console.error("[NGO] Failed to save notification:", err.message);
  }
}

module.exports = { addClient, notifyNGO };
