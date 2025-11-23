const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * 🔹 GET user profile (any authenticated user)
 */
router.get("/profile", authMiddleware(), async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("userId", sql.Int, req.userId)
      .query(`
        SELECT id, username, email, team, role, status, created_at, updated_at
        FROM [ksplhrm].[dbo].[User]
        WHERE id = @userId
      `);

    if (!result.recordset.length) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ user: result.recordset[0] });
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ message: "Failed to fetch profile." });
  }
});

/**
 * 🔹 POST submit request (any authenticated user)
 */
router.post("/submit-request", authMiddleware(), async (req, res) => {
  // Example: Store user request in DB (adjust logic as needed)
  const { requestType, details } = req.body;

  if (!requestType || !details) {
    return res.status(400).json({ message: "Request type and details are required." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("userId", sql.Int, req.userId)
      .input("requestType", sql.NVarChar, requestType)
      .input("details", sql.NVarChar, details)
      .input("created_at", sql.DateTime, new Date())
      .query(`
        INSERT INTO [ksplhrm].[dbo].[UserRequests] (user_id, request_type, details, created_at)
        VALUES (@userId, @requestType, @details, @created_at)
      `);

    res.json({
      message: "Request submitted successfully.",
      userId: req.userId,
      userRole: req.userRole
    });
  } catch (err) {
    console.error("Error submitting request:", err);
    res.status(500).json({ message: "Failed to submit request." });
  }
});

/**
 * 🔹 GET user role (any authenticated user)
 */
router.get("/get-role", authMiddleware(), async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("userId", sql.Int, req.userId)
      .query(`
        SELECT role FROM [ksplhrm].[dbo].[User]
        WHERE id = @userId
      `);

    if (!result.recordset.length) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ role: result.recordset[0].role });
  } catch (err) {
    console.error("Error fetching role:", err);
    res.status(500).json({ message: "Failed to fetch role." });
  }
});

module.exports = router;
