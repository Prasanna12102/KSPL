// Enhanced ShiftAdjustmentRoutes.js with improved error handling and logging
const express = require("express");
const router = express.Router();
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

console.log("🔄 Loading enhanced shiftAdjustmentRoutes.js");

// Enhanced notification creation with better error handling
async function createNotification(pool, message, type, relatedShiftAdjustmentId = null, relatedPermissionId = null, relatedUserId = null, targetUserId = null, targetRole = null, targetTeam = null) {
  try {
    console.log("📢 Creating notification:", {
      message: message.substring(0, 50) + "...",
      type,
      relatedShiftAdjustmentId,
      relatedUserId,
      targetUserId,
      targetRole,
      targetTeam
    });

    const request = pool.request();
    request.input("message", sql.NVarChar, message);
    request.input("type", sql.NVarChar, type);
    request.input("status", sql.NVarChar, 'unread');
    request.input("createdAt", sql.DateTime, new Date());

    let query = `
      INSERT INTO [ksplhrm].[dbo].[Notifications]
      (message, type, status, created_at
    `;
    let values = `VALUES (@message, @type, @status, @createdAt`;

    if (relatedShiftAdjustmentId !== null) {
      query += `, related_shift_adjustment_id`;
      values += `, @relatedShiftAdjustmentId`;
      request.input("relatedShiftAdjustmentId", sql.Int, relatedShiftAdjustmentId);
    }
    if (relatedPermissionId !== null) {
      query += `, related_permission_id`;
      values += `, @relatedPermissionId`;
      request.input("relatedPermissionId", sql.Int, relatedPermissionId);
    }
    if (relatedUserId !== null) {
      query += `, related_user_id`;
      values += `, @relatedUserId`;
      request.input("relatedUserId", sql.Int, relatedUserId);
    }
    if (targetUserId !== null) {
      query += `, target_user_id`;
      values += `, @targetUserId`;
      request.input("targetUserId", sql.Int, targetUserId);
    }
    if (targetRole !== null) {
      query += `, target_role`;
      values += `, @targetRole`;
      request.input("targetRole", sql.NVarChar, targetRole);
    }
    if (targetTeam !== null) {
      query += `, target_team`;
      values += `, @targetTeam`;
      request.input("targetTeam", sql.NVarChar, targetTeam);
    }

    query += `) ${values});`;

    await request.query(query);
    console.log("✅ Notification created successfully");
    return true;
  } catch (error) {
    console.error("❌ Error creating notification:", error.message);
    return false;
  }
}

// Enhanced manager finder with better error handling
async function findManagerForTeam(pool, teamName) {
  try {
    console.log(`🔍 Finding manager for team: ${teamName}`);
    const result = await pool.request()
      .input('team', sql.VarChar, teamName)
      .query(`
        SELECT id, username FROM [ksplhrm].[dbo].[User]
        WHERE team = @team AND role = 'Manager' AND status = 'Approved'
      `);

    if (result.recordset.length > 0) {
      console.log(`✅ Manager found: ${result.recordset[0].username} (ID: ${result.recordset[0].id})`);
      return result.recordset[0];
    } else {
      console.log(`⚠️ No manager found for team: ${teamName}`);
      return null;
    }
  } catch (error) {
    console.error("❌ Error finding manager for team:", error.message);
    return null;
  }
}

// GET current user's shift with enhanced error handling
router.get("/api/users/:userId/shift", async (req, res) => {
  const { userId } = req.params;
  console.log(`🔍 Fetching shift for user ID: ${userId}`);
  
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT shift FROM [ksplhrm].[dbo].[UserShifts] WHERE user_id = @userId');

    if (result.recordset.length > 0) {
      console.log(`✅ User ${userId} current shift: ${result.recordset[0].shift}`);
      res.status(200).json({ shift: result.recordset[0].shift });
    } else {
      console.log(`⚠️ No shift assigned for user ID: ${userId}`);
      res.status(200).json({ shift: null });
    }
  } catch (error) {
    console.error("❌ Error fetching user shift:", error.message);
    res.status(500).json({ 
      message: "Failed to fetch user shift", 
      error: error.message 
    });
  }
});

// Enhanced teammate fetching with better filtering
router.get("/api/team-members-for-swap", async (req, res) => {
  const { team, currentUserId, targetShift } = req.query;
  console.log(`🔍 Fetching teammates for swap:`, { team, currentUserId, targetShift });

  if (!team || !currentUserId) {
    return res.status(400).json({ 
      message: "Team and currentUserId are required." 
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();
    request.input("team", sql.VarChar, team);
    request.input("currentUserId", sql.Int, currentUserId);

    let query = `
      SELECT
        U.id,
        U.username,
        US.shift
      FROM [ksplhrm].[dbo].[User] U
      LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
      WHERE U.team = @team
        AND U.id != @currentUserId
        AND U.status = 'Approved'
        AND U.role = 'User'
    `;

    if (targetShift) {
      query += ` AND US.shift = @targetShift`;
      request.input("targetShift", sql.VarChar, targetShift);
    }

    query += ` ORDER BY U.username;`;

    const result = await request.query(query);
    console.log(`✅ Found ${result.recordset.length} potential swap partners`);
    
    res.status(200).json({
      message: "Teammates retrieved successfully.",
      data: result.recordset,
    });
  } catch (error) {
    console.error("❌ Error fetching teammates:", error.message);
    res.status(500).json({ 
      message: "Failed to fetch teammates", 
      error: error.message 
    });
  }
});

// Enhanced shift adjustment submission with better validation
router.post("/shift-adjustments/submit", async (req, res) => {
  console.log("📝 Shift adjustment request received");
  console.log("Request body:", req.body);

  const {
    name,
    team,
    requestDate,
    currentShift,
    desiredShift,
    swapWithUserId,
    swapWithUsername,
    reason,
    userId,
  } = req.body;

  // Enhanced validation
  if (!userId || !name || !team || !currentShift || !desiredShift) {
    return res.status(400).json({
      message: "Missing required fields: userId, name, team, currentShift, desiredShift"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();

    // Determine initial status
    let initialStatus = 'Pending Manager Approval';
    if (swapWithUserId && swapWithUsername) {
      initialStatus = 'Pending Swap Partner Approval';
    }

    console.log(`📋 Creating shift adjustment with status: ${initialStatus}`);

    // Input parameters
    request.input("userId", sql.Int, userId);
    request.input("name", sql.NVarChar, name);
    request.input("team", sql.NVarChar, team);
    request.input("requestDate", sql.Date, requestDate);
    request.input("currentShift", sql.NVarChar, currentShift);
    request.input("desiredShift", sql.NVarChar, desiredShift);
    request.input("swapWithUserId", sql.Int, swapWithUserId || null);
    request.input("swapWithUsername", sql.NVarChar, swapWithUsername || null);
    request.input("reason", sql.NVarChar, reason);
    request.input("status", sql.NVarChar, initialStatus);

    // Insert shift adjustment request
    const insertQuery = `
      INSERT INTO [ksplhrm].[dbo].[ShiftAdjustments]
      (user_id, name, team, request_date, current_shift, desired_shift, swap_with_user_id, swap_with_username, reason, status)
      VALUES (@userId, @name, @team, @requestDate, @currentShift, @desiredShift, @swapWithUserId, @swapWithUsername, @reason, @status);
      SELECT SCOPE_IDENTITY() AS id;
    `;

    const result = await request.query(insertQuery);
    const newShiftAdjustmentId = result.recordset[0].id;
    console.log(`✅ Shift adjustment created with ID: ${newShiftAdjustmentId}`);

    // Create appropriate notifications
    if (swapWithUserId && swapWithUsername) {
      // Notify swap partner
      const notificationMessage = `${name} (Team: ${team}) wants to swap shifts with you! ` +
                                  `They want to change from ${currentShift} to ${desiredShift}. ` +
                                  `You are currently on ${desiredShift}. Please review.`;

      await createNotification(
        pool,
        notificationMessage,
        'shift_swap_request',
        newShiftAdjustmentId,
        null,
        userId,
        swapWithUserId,
        null,
        null
      );
    } else {
      // Notify manager directly
      const manager = await findManagerForTeam(pool, team);
      if (manager) {
        const managerMessage = `Shift adjustment request from ${name} needs your review. ` +
                               `They want to change from ${currentShift} to ${desiredShift}.`;
        await createNotification(
          pool,
          managerMessage,
          'direct_shift_adjustment_request',
          newShiftAdjustmentId,
          null,
          userId,
          manager.id,
          'Manager',
          team
        );
      }
    }

    res.status(200).json({ 
      message: "Shift adjustment request submitted successfully.",
      shiftAdjustmentId: newShiftAdjustmentId
    });
  } catch (error) {
    console.error("❌ Shift request submission error:", error.message);
    res.status(500).json({ 
      message: "Failed to submit shift adjustment request", 
      error: error.message 
    });
  }
});

// Enhanced swap partner review with better status tracking
router.put("/shift-adjustments/review-swap/:id", async (req, res) => {
  console.log("🤝 Swap partner review request received");
  const { id } = req.params;
  const { accept, reviewerId, reviewerName } = req.body;

  if (!reviewerId || !reviewerName || typeof accept !== 'boolean') {
    return res.status(400).json({
      message: "Missing required fields: reviewerId, reviewerName, accept (boolean)"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);
    
    // Update shift adjustment status
    const newStatus = accept ? 'Swap Partner Approved' : 'Swap Partner Rejected';
    console.log(`📋 Updating shift adjustment ${id} status to: ${newStatus}`);
    
    await pool.request()
      .input("shiftAdjustmentId", sql.Int, id)
      .input("newStatus", sql.NVarChar, newStatus)
      .input("decisionTime", sql.DateTime, new Date())
      .query(`
        UPDATE [ksplhrm].[dbo].[ShiftAdjustments]
        SET status = @newStatus, partner_decision_at = @decisionTime
        WHERE id = @shiftAdjustmentId;
      `);

    // Mark original notification as read
    await pool.request()
      .input("shiftAdjustmentId", sql.Int, id)
      .input("reviewerId", sql.Int, reviewerId)
      .query(`
        UPDATE [ksplhrm].[dbo].[Notifications]
        SET status = 'read', read_at = GETDATE()
        WHERE related_shift_adjustment_id = @shiftAdjustmentId
        AND target_user_id = @reviewerId
        AND type = 'shift_swap_request';
      `);

    // Get original request details
    const originalRequest = await pool.request()
      .input("shiftAdjustmentId", sql.Int, id)
      .query(`
        SELECT user_id, name, team, current_shift, desired_shift
        FROM [ksplhrm].[dbo].[ShiftAdjustments]
        WHERE id = @shiftAdjustmentId;
      `);

    if (originalRequest.recordset.length === 0) {
      return res.status(404).json({ 
        message: "Shift adjustment request not found." 
      });
    }

    const { user_id, name, team, current_shift, desired_shift } = originalRequest.recordset[0];

    // Notify requester of decision
    const requesterMessage = accept
      ? `${reviewerName} has ACCEPTED your shift swap request for ${current_shift} to ${desired_shift}. It is now pending manager approval.`
      : `${reviewerName} has REJECTED your shift swap request for ${current_shift} to ${desired_shift}.`;

    await createNotification(
      pool,
      requesterMessage,
      'shift_swap_response',
      id,
      null,
      reviewerId,
      user_id,
      null,
      null
    );

    // If accepted, notify manager
    if (accept) {
      const manager = await findManagerForTeam(pool, team);
      if (manager) {
        const managerMessage = `Shift swap request from ${name} has been approved by ${reviewerName}. ` +
                              `${name} wants to change from ${current_shift} to ${desired_shift}. ` +
                              `Please review and approve/reject this request.`;

        await createNotification(
          pool,
          managerMessage,
          'shift_swap_pending_manager_approval',
          id,
          null,
          user_id,
          manager.id,
          'Manager',
          team
        );
      }
    }

    console.log(`✅ Swap partner review completed: ${accept ? 'ACCEPTED' : 'REJECTED'}`);
    res.status(200).json({ 
      message: "Shift swap request reviewed successfully.",
      decision: accept ? 'accepted' : 'rejected'
    });
  } catch (error) {
    console.error("❌ Error reviewing shift swap request:", error.message);
    res.status(500).json({ 
      message: "Failed to review shift swap request", 
      error: error.message 
    });
  }
});

// Enhanced manager review with transaction support
router.put("/shift-adjustments/manager-review/:id", async (req, res) => {
  console.log("👔 Manager review request received");
  const { id } = req.params;
  const { approve, managerId, managerName } = req.body;

  if (!managerId || !managerName || typeof approve !== 'boolean') {
    return res.status(400).json({
      message: "Missing required fields: managerId, managerName, approve (boolean)"
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    // Get shift adjustment details
    const shiftAdjustmentResult = await pool.request()
      .input("shiftAdjustmentId", sql.Int, id)
      .query(`
        SELECT user_id, name, team, current_shift, desired_shift, swap_with_user_id, swap_with_username, status
        FROM [ksplhrm].[dbo].[ShiftAdjustments]
        WHERE id = @shiftAdjustmentId;
      `);

    if (shiftAdjustmentResult.recordset.length === 0) {
      return res.status(404).json({ 
        message: "Shift adjustment request not found." 
      });
    }

    const request = shiftAdjustmentResult.recordset[0];
    const { user_id, name, team, current_shift, desired_shift, swap_with_user_id, swap_with_username } = request;

    if (approve) {
      console.log("✅ Manager approved - updating actual shifts");
      
      // Use transaction for atomic updates
      const transaction = pool.transaction();
      await transaction.begin();

      try {
        // Update requester's shift
        await transaction.request()
          .input("userId", sql.Int, user_id)
          .input("newShift", sql.VarChar, desired_shift)
          .query(`
            UPDATE [ksplhrm].[dbo].[UserShifts]
            SET shift = @newShift, assigned_at = GETDATE()
            WHERE user_id = @userId;
          `);

        // If swap partner exists, update their shift too
        if (swap_with_user_id) {
          await transaction.request()
            .input("swapUserId", sql.Int, swap_with_user_id)
            .input("swapShift", sql.VarChar, current_shift)
            .query(`
              UPDATE [ksplhrm].[dbo].[UserShifts]
              SET shift = @swapShift, assigned_at = GETDATE()
              WHERE user_id = @swapUserId;
            `);
        }

        // Update shift adjustment status
        await transaction.request()
          .input("shiftAdjustmentId", sql.Int, id)
          .input("decisionTime", sql.DateTime, new Date())
          .query(`
            UPDATE [ksplhrm].[dbo].[ShiftAdjustments]
            SET status = 'Manager Approved', manager_decision_at = @decisionTime
            WHERE id = @shiftAdjustmentId;
          `);

        await transaction.commit();
        console.log("✅ All shift updates committed successfully");

        // Notify requester of approval
        const requesterMessage = `Your shift adjustment request has been APPROVED by ${managerName}. ` +
                                `Your shift has been changed from ${current_shift} to ${desired_shift}.`;

        await createNotification(
          pool,
          requesterMessage,
          'shift_adjustment_approved',
          id,
          null,
          managerId,
          user_id,
          null,
          null
        );

        // If swap partner exists, notify them too
        if (swap_with_user_id && swap_with_username) {
          const swapPartnerMessage = `The shift swap with ${name} has been APPROVED by ${managerName}. ` +
                                    `Your shift has been changed from ${desired_shift} to ${current_shift}.`;

          await createNotification(
            pool,
            swapPartnerMessage,
            'shift_adjustment_approved',
            id,
            null,
            managerId,
            swap_with_user_id,
            null,
            null
          );
        }

      } catch (transactionError) {
        await transaction.rollback();
        throw transactionError;
      }

    } else {
      console.log("❌ Manager rejected the request");
      
      // Update status to rejected
      await pool.request()
        .input("shiftAdjustmentId", sql.Int, id)
        .input("decisionTime", sql.DateTime, new Date())
        .query(`
          UPDATE [ksplhrm].[dbo].[ShiftAdjustments]
          SET status = 'Manager Rejected', manager_decision_at = @decisionTime
          WHERE id = @shiftAdjustmentId;
        `);

      // Notify requester of rejection
      const requesterMessage = `Your shift adjustment request has been REJECTED by ${managerName}. ` +
                              `Your shift remains ${current_shift}.`;

      await createNotification(
        pool,
        requesterMessage,
        'shift_adjustment_rejected',
        id,
        null,
        managerId,
        user_id,
        null,
        null
      );

      // If swap partner exists, notify them too
      if (swap_with_user_id && swap_with_username) {
        const swapPartnerMessage = `The shift swap with ${name} has been REJECTED by ${managerName}. ` +
                                  `Your shift remains ${desired_shift}.`;

        await createNotification(
          pool,
          swapPartnerMessage,
          'shift_adjustment_rejected',
          id,
          null,
          managerId,
          swap_with_user_id,
          null,
          null
        );
      }
    }

    // Mark manager notification as read
    await pool.request()
      .input("shiftAdjustmentId", sql.Int, id)
      .input("managerId", sql.Int, managerId)
      .query(`
        UPDATE [ksplhrm].[dbo].[Notifications]
        SET status = 'read', read_at = GETDATE()
        WHERE related_shift_adjustment_id = @shiftAdjustmentId
        AND target_user_id = @managerId
        AND type IN ('shift_swap_pending_manager_approval', 'direct_shift_adjustment_request');
      `);

    console.log(`✅ Manager review completed: ${approve ? 'APPROVED' : 'REJECTED'}`);
    res.status(200).json({ 
      message: "Shift adjustment request reviewed successfully.",
      decision: approve ? 'approved' : 'rejected'
    });

  } catch (error) {
    console.error("❌ Error in manager review:", error.message);
    res.status(500).json({ 
      message: "Failed to review shift adjustment request", 
      error: error.message 
    });
  }
});

// New endpoint: Get shift adjustment history for a user
router.get("/api/shift-adjustments/history/:userId", async (req, res) => {
  const { userId } = req.params;
  console.log(`📋 Fetching shift adjustment history for user: ${userId}`);

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT 
          id,
          name,
          team,
          request_date,
          current_shift,
          desired_shift,
          swap_with_username,
          reason,
          status,
          created_at,
          partner_decision_at,
          manager_decision_at
        FROM [ksplhrm].[dbo].[ShiftAdjustments]
        WHERE user_id = @userId OR swap_with_user_id = @userId
        ORDER BY created_at DESC;
      `);

    console.log(`✅ Found ${result.recordset.length} shift adjustment records`);
    res.status(200).json({
      message: "Shift adjustment history retrieved successfully",
      data: result.recordset
    });

  } catch (error) {
    console.error("❌ Error fetching shift adjustment history:", error.message);
    res.status(500).json({
      message: "Failed to fetch shift adjustment history",
      error: error.message
    });
  }
});

module.exports = router;

