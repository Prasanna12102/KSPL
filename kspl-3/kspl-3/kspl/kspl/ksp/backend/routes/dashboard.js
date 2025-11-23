const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

const router = express.Router();

router.get("/", async (req, res) => {
  let userId = req.query.userId;

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ message: "Missing or invalid userId" });
  }

  userId = parseInt(userId); // Ensure it's a number

  try {
    const pool = await sql.connect(dbConfig);

    const userResult = await pool
      .request()
      .input("userId", sql.Int, userId)
      .query("SELECT role FROM [User] WHERE id = @userId");

    if (!userResult.recordset.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const role = userResult.recordset[0].role.toLowerCase();
    let data = {};

    if (role === "manager") {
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
          ORDER BY created_at DESC
        `)
      ]);

      data = {
        permissions: permissions.recordset[0],
        shifts: shifts.recordset[0],
        recentActivities: recent.recordset.map((r, i) => ({
          id: i + 1,
          action: r.message,
          time: new Date(r.created_at).toLocaleString(),
        })),
      };
    } else if (role === "user") {
      const [permissions, shifts, recent] = await Promise.all([
        pool.request().input("userId", sql.Int, userId).query(`
          SELECT 
            SUM(CASE WHEN DATEDIFF(DAY, created_at, GETDATE()) <= 7 THEN 1 ELSE 0 END) AS week,
            SUM(CASE WHEN DATEDIFF(MONTH, created_at, GETDATE()) = 0 THEN 1 ELSE 0 END) AS month,
            COUNT(*) AS year
          FROM Permissions
          WHERE user_id = @userId
        `),
        pool.request().input("userId", sql.Int, userId).query(`
          SELECT 
            SUM(CASE WHEN DATEDIFF(DAY, created_at, GETDATE()) <= 7 THEN 1 ELSE 0 END) AS week,
            SUM(CASE WHEN DATEDIFF(MONTH, created_at, GETDATE()) = 0 THEN 1 ELSE 0 END) AS month,
            COUNT(*) AS year
          FROM ShiftAdjustments
          WHERE user_id = @userId
        `),
        pool.request().input("userId", sql.Int, userId).query(`
          SELECT TOP 5 message, created_at
          FROM Notifications
          WHERE target_user_id = @userId
          ORDER BY created_at DESC
        `)
      ]);

      data = {
        permissions: permissions.recordset[0],
        shifts: shifts.recordset[0],
        recentActivities: recent.recordset.map((r, i) => ({
          id: i + 1,
          action: r.message,
          time: new Date(r.created_at).toLocaleString(),
        })),
      };
    } else {
      return res.status(403).json({ message: "Unauthorized role" });
    }

    res.json({ role, data });

  } catch (err) {
    console.error("Dashboard route error:", err);
    res.status(500).json({ message: "Dashboard fetch failed" });
  }
});

module.exports = router;
