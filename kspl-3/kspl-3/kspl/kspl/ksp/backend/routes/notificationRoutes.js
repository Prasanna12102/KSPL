// Enhanced notificationRoutes.js with improved filtering and performance
const express = require("express");
const router = express.Router();
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

console.log("🔔 Loading enhanced notificationRoutes.js");

// Enhanced notification fetching with role-based filtering
router.get("/api/notifications", async (req, res) => {
  const { userId, role, team } = req.query;
  console.log("📬 Fetching notifications for:", { userId, role, team });

  if (!userId || !role) {
    return res.status(400).json({
      message: "Missing required parameters: userId and role"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    
    // Base query for notifications
    let query = `
      SELECT 
        N.id,
        N.message,
        N.type,
        N.status,
        N.created_at,
        N.read_at,
        N.related_shift_adjustment_id,
        N.related_permission_id,
        N.related_user_id,
        N.target_user_id,
        N.target_role,
        N.target_team
      FROM [ksplhrm].[dbo].[Notifications] N
      WHERE 1=1
    `;

    // Role-based filtering logic
    if (role === 'Admin') {
      // Admins see all notifications or those specifically targeted to them
      query += ` AND (N.target_role = 'Admin' OR N.target_user_id = @userId OR N.target_role IS NULL)`;
      request.input("userId", sql.Int, userId);
    } else if (role === 'Manager') {
      // Managers see notifications for their team or specifically targeted to them
      query += ` AND (
        (N.target_role = 'Manager' AND N.target_team = @team) OR 
        N.target_user_id = @userId OR
        (N.type IN ('permission_request', 'shift_swap_pending_manager_approval', 'direct_shift_adjustment_request') AND N.target_team = @team)
      )`;
      request.input("userId", sql.Int, userId);
      request.input("team", sql.VarChar, team);
    } else {
      // Regular users see only notifications specifically targeted to them
      query += ` AND N.target_user_id = @userId`;
      request.input("userId", sql.Int, userId);
    }

    // Order by most recent first
    query += ` ORDER BY N.created_at DESC`;

    console.log("🔍 Executing notification query for role:", role);
    const result = await request.query(query);
    
    console.log(`✅ Found ${result.recordset.length} notifications for user ${userId} (${role})`);
    
    res.status(200).json({
      message: "Notifications retrieved successfully",
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (error) {
    console.error("❌ Error fetching notifications:", error.message);
    res.status(500).json({
      message: "Failed to fetch notifications",
      error: error.message
    });
  }
});

// Enhanced notification read marking with better validation
router.post("/api/notifications/read", async (req, res) => {
  const { notificationId, userId } = req.body;
  console.log("📖 Marking notification as read:", { notificationId, userId });

  if (!notificationId || !userId) {
    return res.status(400).json({
      message: "Missing required fields: notificationId and userId"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    
    // First, verify the notification belongs to the user or they have permission to mark it as read
    const verifyResult = await pool.request()
      .input("notificationId", sql.Int, notificationId)
      .input("userId", sql.Int, userId)
      .query(`
        SELECT id, target_user_id, target_role, status
        FROM [ksplhrm].[dbo].[Notifications]
        WHERE id = @notificationId
        AND (target_user_id = @userId OR target_user_id IS NULL);
      `);

    if (verifyResult.recordset.length === 0) {
      return res.status(404).json({
        message: "Notification not found or access denied"
      });
    }

    const notification = verifyResult.recordset[0];
    
    if (notification.status === 'read') {
      return res.status(200).json({
        message: "Notification already marked as read"
      });
    }

    // Mark as read
    await pool.request()
      .input("notificationId", sql.Int, notificationId)
      .input("readAt", sql.DateTime, new Date())
      .query(`
        UPDATE [ksplhrm].[dbo].[Notifications]
        SET status = 'read', read_at = @readAt
        WHERE id = @notificationId;
      `);

    console.log(`✅ Notification ${notificationId} marked as read by user ${userId}`);
    
    res.status(200).json({
      message: "Notification marked as read successfully"
    });

  } catch (error) {
    console.error("❌ Error marking notification as read:", error.message);
    res.status(500).json({
      message: "Failed to mark notification as read",
      error: error.message
    });
  }
});

// New endpoint: Get notification count for navbar
router.get("/api/notifications/count", async (req, res) => {
  const { userId, role, team } = req.query;
  console.log("🔢 Fetching notification count for:", { userId, role, team });

  if (!userId || !role) {
    return res.status(400).json({
      message: "Missing required parameters: userId and role"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    
    // Base query for unread notification count
    let query = `
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[Notifications] N
      WHERE N.status = 'unread'
    `;

    // Role-based filtering logic (same as main notifications endpoint)
    if (role === 'Admin') {
      query += ` AND (N.target_role = 'Admin' OR N.target_user_id = @userId OR N.target_role IS NULL)`;
      request.input("userId", sql.Int, userId);
    } else if (role === 'Manager') {
      query += ` AND (
        (N.target_role = 'Manager' AND N.target_team = @team) OR 
        N.target_user_id = @userId OR
        (N.type IN ('permission_request', 'shift_swap_pending_manager_approval', 'direct_shift_adjustment_request') AND N.target_team = @team)
      )`;
      request.input("userId", sql.Int, userId);
      request.input("team", sql.VarChar, team);
    } else {
      query += ` AND N.target_user_id = @userId`;
      request.input("userId", sql.Int, userId);
    }

    const result = await request.query(query);
    const count = result.recordset[0].count;
    
    console.log(`✅ Unread notification count for user ${userId} (${role}): ${count}`);
    
    res.status(200).json({
      count: count
    });

  } catch (error) {
    console.error("❌ Error fetching notification count:", error.message);
    res.status(500).json({
      message: "Failed to fetch notification count",
      error: error.message,
      count: 0
    });
  }
});

// New endpoint: Mark all notifications as read for a user
router.post("/api/notifications/mark-all-read", async (req, res) => {
  const { userId, role, team } = req.body;
  console.log("📖📖 Marking all notifications as read for:", { userId, role, team });

  if (!userId || !role) {
    return res.status(400).json({
      message: "Missing required parameters: userId and role"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    
    // Base query for marking notifications as read
    let query = `
      UPDATE [ksplhrm].[dbo].[Notifications]
      SET status = 'read', read_at = @readAt
      WHERE status = 'unread'
    `;

    request.input("readAt", sql.DateTime, new Date());

    // Role-based filtering logic (same as main notifications endpoint)
    if (role === 'Admin') {
      query += ` AND (target_role = 'Admin' OR target_user_id = @userId OR target_role IS NULL)`;
      request.input("userId", sql.Int, userId);
    } else if (role === 'Manager') {
      query += ` AND (
        (target_role = 'Manager' AND target_team = @team) OR 
        target_user_id = @userId OR
        (type IN ('permission_request', 'shift_swap_pending_manager_approval', 'direct_shift_adjustment_request') AND target_team = @team)
      )`;
      request.input("userId", sql.Int, userId);
      request.input("team", sql.VarChar, team);
    } else {
      query += ` AND target_user_id = @userId`;
      request.input("userId", sql.Int, userId);
    }

    const result = await request.query(query);
    const rowsAffected = result.rowsAffected[0];
    
    console.log(`✅ Marked ${rowsAffected} notifications as read for user ${userId} (${role})`);
    
    res.status(200).json({
      message: `${rowsAffected} notifications marked as read`,
      count: rowsAffected
    });

  } catch (error) {
    console.error("❌ Error marking all notifications as read:", error.message);
    res.status(500).json({
      message: "Failed to mark all notifications as read",
      error: error.message
    });
  }
});

// New endpoint: Delete old read notifications (cleanup)
router.delete("/api/notifications/cleanup", async (req, res) => {
  const { daysOld = 30 } = req.query; // Default to 30 days
  console.log(`🧹 Cleaning up notifications older than ${daysOld} days`);

  try {
    const pool = await sql.connect(dbConfig);
    
    const result = await pool.request()
      .input("daysOld", sql.Int, daysOld)
      .query(`
        DELETE FROM [ksplhrm].[dbo].[Notifications]
        WHERE status = 'read'
        AND read_at < DATEADD(day, -@daysOld, GETDATE());
      `);

    const deletedCount = result.rowsAffected[0];
    console.log(`✅ Deleted ${deletedCount} old notifications`);
    
    res.status(200).json({
      message: `Cleanup completed: ${deletedCount} old notifications deleted`,
      deletedCount: deletedCount
    });

  } catch (error) {
    console.error("❌ Error during notification cleanup:", error.message);
    res.status(500).json({
      message: "Failed to cleanup old notifications",
      error: error.message
    });
  }
});

// New endpoint: Get notification statistics
router.get("/api/notifications/stats", async (req, res) => {
  const { userId, role, team } = req.query;
  console.log("📊 Fetching notification statistics for:", { userId, role, team });

  if (!userId || !role) {
    return res.status(400).json({
      message: "Missing required parameters: userId and role"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    
    // Base query for notification statistics
    let query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) as unread,
        SUM(CASE WHEN status = 'read' THEN 1 ELSE 0 END) as read,
        COUNT(DISTINCT type) as types,
        MAX(created_at) as latest_notification
      FROM [ksplhrm].[dbo].[Notifications] N
      WHERE 1=1
    `;

    // Role-based filtering logic
    if (role === 'Admin') {
      query += ` AND (N.target_role = 'Admin' OR N.target_user_id = @userId OR N.target_role IS NULL)`;
      request.input("userId", sql.Int, userId);
    } else if (role === 'Manager') {
      query += ` AND (
        (N.target_role = 'Manager' AND N.target_team = @team) OR 
        N.target_user_id = @userId OR
        (N.type IN ('permission_request', 'shift_swap_pending_manager_approval', 'direct_shift_adjustment_request') AND N.target_team = @team)
      )`;
      request.input("userId", sql.Int, userId);
      request.input("team", sql.VarChar, team);
    } else {
      query += ` AND N.target_user_id = @userId`;
      request.input("userId", sql.Int, userId);
    }

    const result = await request.query(query);
    const stats = result.recordset[0];
    
    console.log(`✅ Notification statistics for user ${userId} (${role}):`, stats);
    
    res.status(200).json({
      message: "Notification statistics retrieved successfully",
      data: {
        total: stats.total || 0,
        unread: stats.unread || 0,
        read: stats.read || 0,
        types: stats.types || 0,
        latest_notification: stats.latest_notification
      }
    });

  } catch (error) {
    console.error("❌ Error fetching notification statistics:", error.message);
    res.status(500).json({
      message: "Failed to fetch notification statistics",
      error: error.message
    });
  }
});

module.exports = router;

