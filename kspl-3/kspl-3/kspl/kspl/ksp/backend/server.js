const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config(); // Load environment variables from .env file

const app = express();

// --- ROUTES - Import all your route files ---
// const adminRoutes = require("./routes/adminRoutes"); // ❌ DEACTIVATED: This is the old, conflicting file.
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const managerRoutes = require("./routes/managerNotifications");
const userNotifications = require("./routes/userNotifications");
const notificationsRouter = require("./routes/notifications");
const teamRoutes = require("./routes/teamRoutes");
const permissions = require("./routes/permissions");
const leaves = require("./routes/leaves");
const shiftAdjustmentRoutes = require("./routes/ShiftAdjustmentRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const managerDashboard = require("./routes/managerdashboard");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes"); // ✅ This is the correct, consolidated admin router.
const userdashboardRoutes = require("./routes/userdashboard");

// --- MIDDLEWARE ---
app.use(cors({ origin: "http://localhost:3000" } ));
app.use(express.json());
// Note: bodyParser.json() is redundant if you use express.json(), but it doesn't hurt.
app.use(bodyParser.json()); 

// --- ROUTE USAGE ---
// ✅ FIXED: All admin-related API calls will now be handled by the correct file.
app.use("/api/admin", adminDashboardRoutes); 

// --- Other Routes ---
// app.use("/admin", adminRoutes); // ❌ DEACTIVATED: This line is removed to prevent conflicts.
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/manager", managerRoutes);
app.use("/user", userNotifications);
app.use("/api/notifications", notificationsRouter);
app.use(teamRoutes);
app.use("/permissions", permissions);
app.use("/leaves", leaves);
app.use("/", shiftAdjustmentRoutes);
app.use("/", shiftRoutes);
app.use("/api/manager-dashboard", managerDashboard);
app.use("/api/userdashboard", userdashboardRoutes);

// Basic root route to confirm backend is running
app.get("/", (req, res) => {
  res.json({ message: "Backend is running!" });
});

// --- ERROR HANDLER ---
app.use((err, req, res, next) => {
  console.error("🚨 Backend Error:", err.stack);
  res.status(500).send("Something went wrong!");
});

// --- START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
