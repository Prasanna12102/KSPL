// routes/adminRoutes.js
// ✅ NO CHANGES NEEDED - This file is already correct.
// The frontend will now call these endpoints correctly.

const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * 🔹 GET all users (Admin only)
 * Frontend will call: GET /admin/all-users
 */
router.get("/all-users", authMiddleware(["Admin"]), async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT U.id AS user_id, U.username, U.email, U.team, U.role, U.status, 
             U.created_at, U.updated_at, US.shift
      FROM [ksplhrm].[dbo].[User] U
      LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
      ORDER BY U.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching all users:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

/**
 * 🔹 GET users by status (Admin only)
 * Frontend will call: GET /admin/users/Pending (or Approved, Rejected)
 */
router.get("/users/:status", authMiddleware(["Admin"]), async (req, res) => {
  const { status } = req.params;
  const validStatuses = ["Pending", "Approved", "Rejected"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("status", sql.NVarChar, status)
      .query(`
        SELECT U.id AS user_id, U.username, U.email, U.team, U.role, U.status, 
               U.created_at, U.updated_at, US.shift
        FROM [ksplhrm].[dbo].[User] U
        LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
        WHERE U.status = @status
        ORDER BY U.created_at DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(`Error fetching ${status} users:`, err);
    res.status(500).json({ message: `Failed to fetch ${status} users` });
  }
});

/**
 * 🔹 Approve/Reject user (Admin only)
 * Frontend will call: POST /admin/approve-user
 */
router.post("/approve-user", authMiddleware(["Admin"]), async (req, res) => {
  const { userId, approve } = req.body;

  if (!userId || typeof approve !== "boolean") {
    return res.status(400).json({ message: "Invalid request data." });
  }

  const newStatus = approve ? "Approved" : "Rejected";

  try {
    const pool = await sql.connect(dbConfig);
    // ... (rest of the function is correct)
    const checkResult = await pool.request()
      .input("id", sql.Int, userId)
      .query("SELECT status FROM [ksplhrm].[dbo].[User] WHERE id = @id");

    if (!checkResult.recordset.length) {
      return res.status(404).json({ message: "User not found." });
    }

    const currentStatus = checkResult.recordset[0].status;
    if (currentStatus !== "Pending") {
      return res.status(400).json({ message: `User has already been ${currentStatus.toLowerCase()}.` });
    }

    await pool.request()
      .input("status", sql.NVarChar, newStatus)
      .input("id", sql.Int, userId)
      .input("updated_at", sql.DateTime, new Date())
      .query(`
        UPDATE [ksplhrm].[dbo].[User]
        SET status = @status, updated_at = @updated_at
        WHERE id = @id
      `);

    res.json({
      message: `User has been ${newStatus.toLowerCase()}.`,
      userId,
      newStatus,
    });
  } catch (err) {
    console.error("Error updating user status:", err);
    res.status(500).json({ message: "Failed to update user status." });
  }
});

// ... (The rest of your routes: /users/:userId/shift, /notifications, etc., are also correctly defined)

module.exports = router;
