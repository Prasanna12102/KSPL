const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');
const checkUserRole = require('../middleware/checkUserRole');

const router = express.Router();

router.get('/notifications', checkUserRole, async (req, res) => {
    const { userId } = req.headers; // Ensure userId is passed in headers
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(`
                SELECT id AS notification_id, message, status AS notification_status
                FROM [ksplhrm].[dbo].[Notifications]
                WHERE user_id = @userId
                ORDER BY created_at DESC
            `);
        res.status(200).json(result.recordset);
    } catch (error) {
        console.error("Error fetching user notifications:", error);
        res.status(500).json({ message: "Error fetching notifications." });
    }
});


module.exports = router;
