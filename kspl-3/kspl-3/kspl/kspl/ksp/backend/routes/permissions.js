const express = require("express");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

const router = express.Router();

// ✅ POST - Submit permission request with proper notifications
router.post("/submit", async (req, res) => {
  const { name, team, date, time, reason, hours, number, userId } = req.body;

  console.log("📝 Incoming permission request:", req.body);

  // Validate required fields
  if (!name || !team || !userId) {
    return res.status(400).json({
      message: "Name, team, and user ID are required."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    // Insert into Permissions table
    const permissionResult = await pool.request()
      .input("name", sql.NVarChar, name)
      .input("team", sql.NVarChar, team)
      .input("date", sql.Date, date)
      .input("time", sql.VarChar, time)
      .input("reason", sql.NVarChar, reason)
      .input("hours", sql.Int, hours || 0)
      .input("number", sql.Int, number || 0)
      .input("user_id", sql.Int, userId)
      .input("status", sql.NVarChar, "pending")
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Permissions]
        (name, team, date, time, reason, hours, number, user_id, status, created_at)
        OUTPUT INSERTED.id
        VALUES (@name, @team, @date, @time, @reason, @hours, @number, @user_id, @status, GETDATE())
      `);

    const permissionId = permissionResult.recordset[0].id;

    // Create notification for managers of the same team
    await pool.request()
      .input("message", sql.NVarChar, `New permission request from ${name} (${team})`)
      .input("type", sql.NVarChar, "permission_request")
      .input("status", sql.NVarChar, "unread")
      .input("target_role", sql.NVarChar, "Manager")
      .input("target_team", sql.NVarChar, team)
      .input("related_user_id", sql.Int, userId)
      .input("related_permission_id", sql.Int, permissionId)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_role, target_team, related_user_id, related_permission_id, created_at)
        VALUES (@message, @type, @status, @target_role, @target_team, @related_user_id, @related_permission_id, GETDATE())
      `);

    console.log(`✅ Permission request submitted with ID: ${permissionId}`);

    res.status(200).json({
      message: "Permission request submitted successfully and manager notified",
      permissionId: permissionId
    });

  } catch (err) {
    console.error("❌ Error submitting permission:", err.message);
    res.status(500).json({
      message: "Failed to submit permission request",
      error: err.message
    });
  }
});

// ✅ GET - Get pending permissions for managers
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
          p.id,
          p.name,
          p.team,
          p.date,
          p.time,
          p.reason,
          p.hours,
          p.number,
          p.status,
          p.created_at,
          u.email as user_email
        FROM [ksplhrm].[dbo].[Permissions] p
        LEFT JOIN [ksplhrm].[dbo].[User] u ON p.user_id = u.id
        WHERE p.team = @team AND p.status = 'pending'
        ORDER BY p.created_at DESC
      `);

    res.status(200).json({
      message: "Pending permissions retrieved successfully",
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (err) {
    console.error("❌ Error fetching pending permissions:", err.message);
    res.status(500).json({
      message: "Failed to fetch pending permissions",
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

    // Get permission details first
    const permissionResult = await pool.request()
      .input("id", sql.Int, id)
      .query(`
        SELECT p.*, u.id as user_id, u.username, u.team
        FROM [ksplhrm].[dbo].[Permissions] p
        LEFT JOIN [ksplhrm].[dbo].[User] u ON p.user_id = u.id
        WHERE p.id = @id
      `);

    if (permissionResult.recordset.length === 0) {
      return res.status(404).json({ message: "Permission request not found." });
    }

    const permission = permissionResult.recordset[0];

    // --- DEBUGGING LINE ---
    console.log("DEBUG: Permission object:", permission);
    console.log("DEBUG: permission.user_id value:", permission.user_id, "Type:", typeof permission.user_id);
    // --- END DEBUGGING LINE ---

    // Update permission status
    await pool.request()
      .input("status", sql.NVarChar, status)
      .input("updated_at", sql.DateTime, new Date())
      .input("manager_id", sql.Int, managerId)
      .input("id", sql.Int, id)
      .query(`
        UPDATE [ksplhrm].[dbo].[Permissions]
        SET status = @status, updated_at = @updated_at, reviewed_by = @manager_id
        WHERE id = @id
      `);

    // Create notification for the user who submitted the request
    await pool.request()
      .input("message", sql.NVarChar, `Your permission request has been ${status} by ${managerName}`)
      .input("type", sql.NVarChar, "permission_response")
      .input("status", sql.NVarChar, "unread")
      .input("target_user_id", sql.Int, parseInt(permission.user_id)) // Changed here
      .input("related_permission_id", sql.Int, id)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_user_id, related_permission_id, created_at)
        VALUES (@message, @type, @status, @target_user_id, @related_permission_id, GETDATE())
      `);

    // Create notification for admins about manager decision
    await pool.request()
      .input("message", sql.NVarChar, `Manager ${managerName} ${status} permission request from ${permission.name} (${permission.team})`)
      .input("type", sql.NVarChar, "manager_decision")
      .input("status", sql.NVarChar, "unread")
      .input("target_role", sql.NVarChar, "Admin")
      .input("related_user_id", sql.Int, managerId)
      .input("related_permission_id", sql.Int, id)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, type, status, target_role, related_user_id, related_permission_id, created_at)
        VALUES (@message, @type, @status, @target_role, @related_user_id, @related_permission_id, GETDATE())
      `);

    console.log(`✅ Permission ${status} by manager ${managerName}`);

    res.status(200).json({
      message: `Permission request has been ${status} successfully`,
      status: status
    });

  } catch (err) {
    console.error("❌ Error updating permission status:", err.message);
    res.status(500).json({
      message: "Failed to update permission status",
      error: err.message
    });
  }
});

// ✅ GET - Get user's own permission history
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
          date,
          time,
          reason,
          hours,
          number,
          status,
          created_at,
          updated_at
        FROM [ksplhrm].[dbo].[Permissions]
        WHERE user_id = @userId
        ORDER BY created_at DESC
      `);

    res.status(200).json({
      message: "Permission history retrieved successfully",
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (err) {
    console.error("❌ Error fetching permission history:", err.message);
    res.status(500).json({
      message: "Failed to fetch permission history",
      error: err.message
    });
  }
});

module.exports = router;