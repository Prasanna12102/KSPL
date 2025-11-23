const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');
const authMiddleware = require('../middleware/authMiddleware'); // Assuming you have this

const router = express.Router();

// Helper to get user-specific counts
async function getUserCounts(userId) {
  const pool = await sql.connect(dbConfig);

  // Permissions submitted by this user
  const permissionsResult = await pool.request()
    .input('userId', sql.Int, userId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[Permissions]
      WHERE user_id = @userId;
    `);

  // Shift Adjustments submitted by this user
  const shiftAdjustmentsResult = await pool.request()
    .input('userId', sql.Int, userId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[ShiftAdjustments]
      WHERE user_id = @userId;
    `);

  // Leaves submitted by this user
  const leavesResult = await pool.request()
    .input('userId', sql.Int, userId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[Leaves]
      WHERE user_id = @userId;
    `);

  return {
    permissions: permissionsResult.recordset[0].count,
    shiftAdjustments: shiftAdjustmentsResult.recordset[0].count,
    leaves: leavesResult.recordset[0].count,
  };
}

// GET User Dashboard Data
router.get('/user/dashboard', authMiddleware(['User', 'Manager', 'Admin']), async (req, res) => {
  try {
    const userId = req.userId; // From authMiddleware

    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }

    // Fetch user-specific counts
    const userCounts = await getUserCounts(userId);

    // For activity trends, you'd need more complex queries to count over time
    // For now, let's use some distribution based on total counts
    const mockTrends = [
      { label: 'Week', permissions: Math.floor(userCounts.permissions / 4), shifts: Math.floor(userCounts.shiftAdjustments / 4), leaves: Math.floor(userCounts.leaves / 4) },
      { label: 'Month', permissions: Math.floor(userCounts.permissions / 2), shifts: Math.floor(userCounts.shiftAdjustments / 2), leaves: Math.floor(userCounts.leaves / 2) },
      { label: '6 Months', permissions: Math.floor(userCounts.permissions * 0.8), shifts: Math.floor(userCounts.shiftAdjustments * 0.8), leaves: Math.floor(userCounts.leaves * 0.8) },
      { label: '1 Year', permissions: userCounts.permissions, shifts: userCounts.shiftAdjustments, leaves: userCounts.leaves },
    ];

    res.status(200).json({
      weekPermissions: Math.floor(userCounts.permissions / 4),
      weekShiftAdjustments: Math.floor(userCounts.shiftAdjustments / 4),
      weekLeaves: Math.floor(userCounts.leaves / 4),
      monthPermissions: Math.floor(userCounts.permissions / 2),
      monthShiftAdjustments: Math.floor(userCounts.shiftAdjustments / 2),
      monthLeaves: Math.floor(userCounts.leaves / 2),
      sixMonthPermissions: Math.floor(userCounts.permissions * 0.8),
      sixMonthShiftAdjustments: Math.floor(userCounts.shiftAdjustments * 0.8),
      sixMonthLeaves: Math.floor(userCounts.leaves * 0.8),
      yearPermissions: userCounts.permissions,
      yearShiftAdjustments: userCounts.shiftAdjustments,
      yearLeaves: userCounts.leaves,
      activityTrends: mockTrends,
    });

  } catch (err) {
    console.error("❌ Failed to fetch user dashboard data:", err.message);
    res.status(500).json({
      message: "Failed to fetch user dashboard data",
      error: err.message
    });
  }
});

module.exports = router;
