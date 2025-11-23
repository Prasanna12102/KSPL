const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

const router = express.Router();

// ✅ POST - Submit leave request with proper notifications
router.post("/submit", async (req, res) => {
  const { name, team, fromDate, toDate, reason, userId } = req.body;

  console.log("🌴 Incoming leave request:", req.body);

  // Validate required fields
  if (!name || !team || !fromDate || !toDate || !userId) {
    return res.status(400).json({
      message: "Name, team, from date, to date, and user ID are required."
    });
  }

  // Validate date range
  if (new Date(fromDate) > new Date(toDate)) {
    return res.status(400).json({
      message: "From date cannot be after to date."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    // Insert into Leaves table
    const leaveResult = await pool.request()
      .input("name", sql.NVarChar, name)
      .input("team", sql.NVarChar, team)
      .input("fromDate", sql.Date, fromDate)
      .input("toDate", sql.Date, toDate)
      .input("reason", sql.NVarChar, reason)
      .input("user_id", sql.Int, userId)
      .input("status", sql.NVarChar, "pending")
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Leaves]
        (name, team, from_date, to_date, reason, user_id, status, created_at)
        OUTPUT INSERTED.id
        VALUES (@name, @team, @fromDate, @toDate, @reason, @user_id, @status, GETDATE())
      `);

    const leaveId = leaveResult.recordset[0].id;

    // Create notification for managers of the same team
    await pool.request()
      .input("message", sql.NVarChar, `New leave request from ${name} (${team})`)
      .input("type", sql.NVarChar, "leave_request")
      .input("status", sql.NVarChar, "unread")
      .input("target_role", sql.NVarChar, "Manager")
      .input("target_team", sql.NVarChar, team)
      .input("related_user_id", sql.Int, userId)
      .input("related_leave_id", sql.Int, leaveId)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_role, target_team, related_user_id, related_leave_id, created_at)
        VALUES (@message, @type, @status, @target_role, @target_team, @related_user_id, @related_leave_id, GETDATE())
      `);

    console.log(`✅ Leave request submitted with ID: ${leaveId}`);

    res.status(200).json({
      message: "Leave request submitted successfully and manager notified",
      leaveId: leaveId
    });

  } catch (err) {
    console.error("❌ Error submitting leave:", err.message);
    res.status(500).json({
      message: "Failed to submit leave request",
      error: err.message
    });
  }
});

// ✅ GET - Get pending leaves for managers
router.get("/pending", async (req, res) => {
  const { team, managerId } = req.query;

  if (!team || !managerId) {
    return res.status(400).json({
      message: "Team and manager ID are required."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("team", sql.VarChar, team)
      .query(`
        SELECT
          l.id,
          l.name,
          l.team,
          l.from_date,
          l.to_date,
          l.reason,
          l.status,
          l.created_at,
          u.email as user_email
        FROM [ksplhrm].[dbo].[Leaves] l
        LEFT JOIN [ksplhrm].[dbo].[User] u ON l.user_id = u.id
        WHERE l.team = @team AND l.status = 'pending'
        ORDER BY l.created_at DESC
      `);

    res.status(200).json({
      message: "Pending leaves retrieved successfully",
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (err) {
    console.error("❌ Error fetching pending leaves:", err.message);
    res.status(500).json({
      message: "Failed to fetch pending leaves",
      error: err.message
    });
  }
});

// ✅ PUT - Manager approval/rejection with notifications
router.put("/review/:id", async (req, res) => {
  const { id } = req.params;
  const { approve, managerId, managerName } = req.body;

  if (!managerId || !managerName) {
    return res.status(400).json({
      message: "Manager ID and name are required."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const status = approve ? "approved" : "rejected";

    // Get leave details first
    const leaveResult = await pool.request()
      .input("id", sql.Int, id)
      .query(`
        SELECT l.*, u.id as user_id, u.username, u.team
        FROM [ksplhrm].[dbo].[Leaves] l
        LEFT JOIN [ksplhrm].[dbo].[User] u ON l.user_id = u.id
        WHERE l.id = @id
      `);

    if (leaveResult.recordset.length === 0) {
      return res.status(404).json({ message: "Leave request not found." });
    }

    const leave = leaveResult.recordset[0];

    // --- DEBUGGING LINE ---
    console.log("DEBUG: Leave object:", leave);
    console.log("DEBUG: leave.user_id value:", leave.user_id, "Type:", typeof leave.user_id);
    // --- END DEBUGGING LINE ---

    // Update leave status
    await pool.request()
      .input("status", sql.NVarChar, status)
      .input("updated_at", sql.DateTime, new Date())
      .input("manager_id", sql.Int, managerId)
      .input("id", sql.Int, id)
      .query(`
        UPDATE [ksplhrm].[dbo].[Leaves]
        SET status = @status, updated_at = @updated_at, reviewed_by = @manager_id
        WHERE id = @id
      `);

    // Create notification for the user who submitted the request
    await pool.request()
      .input("message", sql.NVarChar, `Your leave request has been ${status} by ${managerName}`)
      .input("type", sql.NVarChar, "leave_response")
      .input("status", sql.NVarChar, "unread")
      .input("target_user_id", sql.Int, parseInt(leave.user_id))
      .input("related_leave_id", sql.Int, id)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_user_id, related_leave_id, created_at)
        VALUES (@message, @type, @status, @target_user_id, @related_leave_id, GETDATE())
      `);

    // Create notification for admins about manager decision
    await pool.request()
      .input("message", sql.NVarChar, `Manager ${managerName} ${status} leave request from ${leave.name} (${leave.team})`)
      .input("type", sql.NVarChar, "manager_decision")
      .input("status", sql.NVarChar, "unread")
      .input("target_role", sql.NVarChar, "Admin")
      .input("related_user_id", sql.Int, managerId)
      .input("related_leave_id", sql.Int, id)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_role, related_user_id, related_leave_id, created_at)
        VALUES (@message, @type, @status, @target_role, @related_user_id, @related_leave_id, GETDATE())
      `);

    console.log(`✅ Leave ${status} by manager ${managerName}`);

    res.status(200).json({
      message: `Leave request has been ${status} successfully`,
      status: status
    });

  } catch (err) {
    console.error("❌ Error updating leave status:", err.message);
    res.status(500).json({
      message: "Failed to update leave status",
      error: err.message
    });
  }
});

// ✅ GET - Get user's own leave history
router.get("/history", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({
      message: "User ID is required."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("userId", sql.Int, userId)
      .query(`
        SELECT
          id,
          name,
          team,
          from_date,
          to_date,
          reason,
          status,
          created_at,
          updated_at
        FROM [ksplhrm].[dbo].[Leaves]
        WHERE user_id = @userId
        ORDER BY created_at DESC
      `);

    res.status(200).json({
      message: "Leave history retrieved successfully",
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (err) {
    console.error("❌ Error fetching leave history:", err.message);
    res.status(500).json({
      message: "Failed to fetch leave history",
      error: err.message
    });
  }
});

module.exports = router;

