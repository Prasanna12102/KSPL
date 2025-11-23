// File: routes/notifications.js

const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');

const router = express.Router();

// ✅ GET - Role-based notifications (no JWT required, uses query params)
router.get('/', async (req, res) => {
  const { userId, role, team } = req.query;

  if (!userId || !role) {
    return res.status(400).json({
      message: "User ID and role are required parameters."
    });
  }

  console.log(`🔔 Fetching notifications for User ID: ${userId}, Role: ${role}, Team: ${team}`);

  try {
    const pool = await sql.connect(dbConfig);
    let query;
    let request = pool.request();

    const baseSelect = `
      SELECT
        n.id,
        n.message,
        n.type,
        n.status,
        n.created_at,
        n.related_user_id,
        n.related_permission_id,
        n.related_shift_adjustment_id,
        n.target_user_id,
        n.target_role,
        n.target_team,
        n.related_leave_id,
        u.username as related_username,
        u.team as related_team,
        p.name as permission_requester,
        p.reason as permission_reason
      FROM [ksplhrm].[dbo].[Notifications] n
      LEFT JOIN [ksplhrm].[dbo].[User] u ON n.related_user_id = u.id
      LEFT JOIN [ksplhrm].[dbo].[Permissions] p ON n.related_permission_id = p.id
    `;

    if (role === 'Admin') {
      query = `
        ${baseSelect}
        WHERE n.target_role = 'Admin' OR n.target_user_id = @userId
        ORDER BY n.created_at DESC;
      `;
      request.input('userId', sql.Int, userId);
    } else if (role === 'Manager') {
      query = `
        ${baseSelect}
        WHERE (n.target_role = 'Manager' AND n.target_team = @team)
           OR n.target_user_id = @userId
        ORDER BY n.created_at DESC;
      `;
      request.input('userId', sql.Int, userId);
      request.input('team', sql.VarChar, team);
    } else {
      query = `
        ${baseSelect}
        WHERE n.target_user_id = @userId
        ORDER BY n.created_at DESC;
      `;
      request.input('userId', sql.Int, userId);
    }

    const result = await request.query(query);
    res.status(200).json({
      message: "Notifications retrieved successfully",
      data: result.recordset,
      count: result.recordset.length,
      userRole: role,
      userTeam: team
    });

  } catch (err) {
    console.error("❌ Failed to fetch notifications:", err.message);
    res.status(500).json({
      message: "Failed to fetch notifications",
      error: err.message
    });
  }
});

// ✅ POST - Mark notification as read
router.post('/read', async (req, res) => {
  const { notificationId, userId } = req.body;

  if (!notificationId || !userId) {
    return res.status(400).json({
      message: "Notification ID and User ID are required."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    await pool.request()
      .input('notificationId', sql.Int, notificationId)
      .input('userId', sql.Int, userId)
      .query(`
        UPDATE [ksplhrm].[dbo].[Notifications]
        SET status = 'read', read_at = GETDATE()
        WHERE id = @notificationId
        AND (target_user_id = @userId OR target_role IN (
          SELECT role FROM [ksplhrm].[dbo].[User] WHERE id = @userId
        ));
      `);

    res.status(200).json({
      message: "Notification marked as read successfully"
    });

  } catch (err) {
    console.error("❌ Failed to mark notification as read:", err.message);
    res.status(500).json({
      message: "Failed to mark notification as read",
      error: err.message
    });
  }
});

// ✅ GET - Get notification count for navbar
router.get('/count', async (req, res) => {
  const { userId, role, team } = req.query;

  if (!userId || !role) {
    return res.status(400).json({
      message: "User ID and role are required parameters."
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    let query;
    let request = pool.request();

    if (role === 'Admin') {
      query = `
        SELECT COUNT(*) as count
        FROM [ksplhrm].[dbo].[Notifications]
        WHERE status = 'unread'
        AND (target_role = 'Admin' OR target_user_id = @userId)
      `;
      request.input('userId', sql.Int, userId);
    } else if (role === 'Manager') {
      query = `
        SELECT COUNT(*) as count
        FROM [ksplhrm].[dbo].[Notifications]
        WHERE status = 'unread'
        AND ((target_role = 'Manager' AND target_team = @team) OR target_user_id = @userId)
      `;
      request.input('userId', sql.Int, userId);
      request.input('team', sql.VarChar, team);
    } else {
      query = `
        SELECT COUNT(*) as count
        FROM [ksplhrm].[dbo].[Notifications]
        WHERE status = 'unread' AND target_user_id = @userId
      `;
      request.input('userId', sql.Int, userId);
    }

    const result = await request.query(query);
    const count = result.recordset[0]?.count || 0;

    res.status(200).json({ count });

  } catch (err) {
    console.error("❌ Failed to get notification count:", err.message);
    res.status(500).json({
      message: "Failed to get notification count",
      error: err.message
    });
  }
});



module.exports = router;
