require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Routes
app.use("/auth", require("./routes/authRoutes"));
app.use("/students", require("./routes/studentRoutes"));
app.use("/hostels", require("./routes/HostelRoutes")); // FIX: was lowercase 'hostelRoutes' — crashes on Linux (case-sensitive FS)
app.use("/menus", require("./routes/menuRoutes"));
app.use("/waste", require("./routes/wasteRoutes"));
app.use("/leaves", require("./routes/leaveRoutes"));
app.use("/analytics", require("./routes/analyticsRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/notifications", require("./routes/Notificationroutes"));
app.use("/cron", require("./routes/cronRoutes")); // NEW: GET /cron/status, POST /cron/test-run

// autoNoShowJob is loaded via cronRoutes.js (which needs its exports) — requiring it
// again here would be redundant since Node caches the module either way.
require("./utils/autoNotReportedJob"); // FIX: was never imported — this cron job never ran before

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

app.use(require("./middleware/errorMiddleware").errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));