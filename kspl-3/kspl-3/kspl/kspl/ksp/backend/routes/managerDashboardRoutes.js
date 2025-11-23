const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Helper to get counts for a manager
async function getManagerCounts(managerId, managerTeam) {
  const pool = await sql.connect(dbConfig);

  // --- Permissions accepted by this manager ---
  // Assuming the column storing the manager's ID in the Permissions table is 'managerId' or 'approvedById'
  // Please check your actual database table for the correct column name.
  const permissionsResult = await pool.request()
    .input('managerId', sql.Int, managerId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[Permissions]
      WHERE managerId = @managerId AND status = 'Approved'; -- OR WHERE approvedById = @managerId
    `);

  // --- Shift Adjustments (direct or swap) approved by this manager ---
  // Assuming the column storing the manager's ID in the ShiftAdjustments table is 'managerId' or 'reviewerId'
  // Please check your actual database table for the correct column name.
  const shiftAdjustmentsResult = await pool.request()
    .input('managerId', sql.Int, managerId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[ShiftAdjustments]
      WHERE managerId = @managerId AND status = 'Approved'; -- OR WHERE reviewerId = @managerId
    `);

  // --- Leaves approved by this manager ---
  // Assuming the column storing the manager's ID in the Leaves table is 'managerId' or 'approvedById'
  // Please check your actual database table for the correct column name.
  const leavesResult = await pool.request()
    .input('managerId', sql.Int, managerId)
    .query(`
      SELECT COUNT(*) as count
      FROM [ksplhrm].[dbo].[Leaves]
      WHERE managerId = @managerId AND status = 'Approved'; -- OR WHERE approvedById = @managerId
    `);

  return {
    permissionsAccepted: permissionsResult.recordset[0].count,
    shiftAdjustmentsAccepted: shiftAdjustmentsResult.recordset[0].count,
    leavesAccepted: leavesResult.recordset[0].count,
  };
}

// GET Manager Dashboard Data
router.get('/manager/dashboard', authMiddleware(['Manager']), async (req, res) => {
  console.log("Manager Dashboard Route Hit!");
  console.log("req.userId from authMiddleware:", req.userId);
  console.log("req.userTeam from authMiddleware:", req.userTeam);

  try {
    const managerId = req.userId; // From authMiddleware
    const managerTeam = req.userTeam; // From authMiddleware

    if (!managerId || !managerTeam) {
      console.log("Manager ID or Team is missing. managerId:", managerId, "managerTeam:", managerTeam);
      return res.status(400).json({ message: "Manager ID and Team are required." });
    }

    // Fetch accepted counts
    const acceptedCounts = await getManagerCounts(managerId, managerTeam);

    // For activity trends, you'd need more complex queries to count approvals over time
    // For now, let's use some mock data for trends, but ensure the accepted counts are real
    // These are just examples of how to distribute the total counts across timeframes
    const mockTrends = [
      { label: 'Week', permissions: Math.floor(acceptedCounts.permissionsAccepted * 0.1), shifts: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.1), leaves: Math.floor(acceptedCounts.leavesAccepted * 0.1) },
      { label: 'Month', permissions: Math.floor(acceptedCounts.permissionsAccepted * 0.3), shifts: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.3), leaves: Math.floor(acceptedCounts.leavesAccepted * 0.3) },
      { label: '6 Months', permissions: Math.floor(acceptedCounts.permissionsAccepted * 0.7), shifts: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.7), leaves: Math.floor(acceptedCounts.leavesAccepted * 0.7) },
      { label: '1 Year', permissions: acceptedCounts.permissionsAccepted, shifts: acceptedCounts.shiftAdjustmentsAccepted, leaves: acceptedCounts.leavesAccepted },
    ];


    res.status(200).json({
      weekPermissions: Math.floor(acceptedCounts.permissionsAccepted * 0.1),
      weekShiftAdjustments: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.1),
      weekLeaves: Math.floor(acceptedCounts.leavesAccepted * 0.1),
      monthPermissions: Math.floor(acceptedCounts.permissionsAccepted * 0.3),
      monthShiftAdjustments: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.3),
      monthLeaves: Math.floor(acceptedCounts.leavesAccepted * 0.3),
      sixMonthPermissions: Math.floor(acceptedCounts.permissionsAccepted * 0.7),
      sixMonthShiftAdjustments: Math.floor(acceptedCounts.shiftAdjustmentsAccepted * 0.7),
      sixMonthLeaves: Math.floor(acceptedCounts.leavesAccepted * 0.7),
      yearPermissions: acceptedCounts.permissionsAccepted,
      yearShiftAdjustments: acceptedCounts.shiftAdjustmentsAccepted,
      yearLeaves: acceptedCounts.leavesAccepted,
      activityTrends: mockTrends, // Use mock trends for now, or implement real trend logic
    });

  } catch (err) {
    console.error("❌ Failed to fetch manager dashboard data:", err.message);
    res.status(500).json({
      message: "Failed to fetch manager dashboard data",
      error: err.message
    });
  }
});

module.exports = router;
