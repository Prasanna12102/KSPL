const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');
const checkManagerRole = require('../middleware/checkManagerRole');

const router = express.Router();

router.get('/notifications', checkManagerRole, async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT n.id AS notification_id, n.message, n.status AS notification_status, 
               u.id AS user_id, u.username, u.email
        FROM [ksplhrm].[dbo].[Notifications] n
        JOIN [ksplhrm].[dbo].[User] u ON n.user_id = u.id
        WHERE n.type IN ('permission', 'shift_adjustment')
        ORDER BY n.created_at DESC
      `);
    res.status(200).json(result.recordset);
  } catch (error) {
    console.error("Error fetching manager notifications:", error);
    res.status(500).json({ message: "Error fetching notifications." });
  }
});

module.exports = router;
