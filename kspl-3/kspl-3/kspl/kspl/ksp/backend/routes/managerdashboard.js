const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

const router = express.Router();

// GET /api/managerdashboard - Fetch manager dashboard stats
router.get("/", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);

    const [permissions, shifts, recent] = await Promise.all([
      pool.request().query(`
        SELECT 
          SUM(CASE WHEN DATEDIFF(DAY, created_at, GETDATE()) <= 7 THEN 1 ELSE 0 END) AS week,
          SUM(CASE WHEN DATEDIFF(MONTH, created_at, GETDATE()) = 0 THEN 1 ELSE 0 END) AS month,
          COUNT(*) AS year
        FROM Permissions
      `),
      pool.request().query(`
        SELECT 
          SUM(CASE WHEN DATEDIFF(DAY, created_at, GETDATE()) <= 7 THEN 1 ELSE 0 END) AS week,
          SUM(CASE WHEN DATEDIFF(MONTH, created_at, GETDATE()) = 0 THEN 1 ELSE 0 END) AS month,
          COUNT(*) AS year
        FROM ShiftAdjustments
      `),
      pool.request().query(`
        SELECT TOP 5 message, created_at 
        FROM Notifications
        WHERE target_user_id IS NULL OR target_user_id = 0
        ORDER BY created_at DESC
      `)
    ]);

    res.json({
      permissions: permissions.recordset[0],
      shifts: shifts.recordset[0],
      recentActivities: recent.recordset.map((r, i) => ({
        id: i + 1,
        action: r.message,
        time: new Date(r.created_at).toLocaleString(),
      })),
    });
  } catch (err) {
    console.error("Manager Dashboard Error:", err);
    res.status(500).json({ message: "Failed to fetch manager dashboard data" });
  }
});

module.exports = router;
