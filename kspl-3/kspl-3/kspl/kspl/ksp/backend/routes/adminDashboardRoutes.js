const express = require('express');
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');
const authMiddleware = require('../middleware/authMiddleware');
const bcrypt = require('bcrypt');

const router = express.Router();

// --- DASHBOARD DATA ---
router.get('/dashboard', authMiddleware(['Admin']), async (req, res) => {
    // This part is fine, no changes needed.
    try {
        const pool = await sql.connect(dbConfig);
        const totalUsersResult = await pool.request().query(`SELECT COUNT(*) as count FROM [ksplhrm].[dbo].[User];`);
        const teamsResult = await pool.request().query(`SELECT team FROM [ksplhrm].[dbo].[User] GROUP BY team;`);
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        const newSignupsResult = await pool.request()
            .input('oneMonthAgo', sql.DateTime, oneMonthAgo)
            .query(`SELECT COUNT(*) as count FROM [ksplhrm].[dbo].[User] WHERE created_at >= @oneMonthAgo;`);
        res.status(200).json({
            totalUsers: totalUsersResult.recordset[0].count,
            numberOfTeams: teamsResult.recordset.length,
            newSignupsLastMonth: newSignupsResult.recordset[0].count,
        });
    } catch (err) {
        console.error("❌ Failed to fetch admin dashboard data:", err.message);
        res.status(500).json({ message: "Failed to fetch admin dashboard data", error: err.message });
    }
});

// --- USER MANAGEMENT API ---

// GET all users
router.get('/users', authMiddleware(['Admin']), async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        // ✅ FIXED: Removed 'phone_no' from the SELECT statement.
        const result = await pool.request().query(`
            SELECT id, username, email, team, role, status, created_at
            FROM [ksplhrm].[dbo].[User]
            ORDER BY created_at DESC;
        `);
        res.status(200).json(result.recordset);
    } catch (err) {
        console.error("❌ Failed to fetch all users:", err.message);
        res.status(500).json({ message: "Failed to fetch users", error: err.message });
    }
});

// POST a new user
router.post('/users', authMiddleware(['Admin']), async (req, res) => {
    // ✅ FIXED: Removed 'phone_no' from the destructured request body.
    const { username, email, password, team, role } = req.body;

    if (!username || !email || !password || !team || !role) {
        return res.status(400).json({ message: "Missing required fields." });
    }

    try {
        const pool = await sql.connect(dbConfig);
        const checkUser = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT id FROM [ksplhrm].[dbo].[User] WHERE email = @email');

        if (checkUser.recordset.length > 0) {
            return res.status(409).json({ message: "User with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const request = pool.request()
            .input('username', sql.NVarChar, username)
            .input('email', sql.NVarChar, email)
            .input('password', sql.NVarChar, hashedPassword)
            .input('team', sql.NVarChar, team)
            .input('role', sql.NVarChar, role)
            .input('status', sql.NVarChar, 'Approved');
        
        // ✅ FIXED: Removed 'phone_no' from the INSERT query.
        const result = await request.query(`
            INSERT INTO [ksplhrm].[dbo].[User] (username, email, password, team, role, status, created_at)
            OUTPUT INSERTED.id
            VALUES (@username, @email, @password, @team, @role, @status, GETDATE());
        `);

        res.status(201).json({ message: "User added successfully", userId: result.recordset[0].id });
    } catch (err) {
        console.error("❌ Error adding new user:", err.message);
        res.status(500).json({ message: "Failed to add user", error: err.message });
    }
});

// PUT (update) an existing user
router.put('/users/:id', authMiddleware(['Admin']), async (req, res) => {
    const userId = req.params.id;
    // ✅ FIXED: Removed 'phone_no' from the destructured request body.
    const { username, email, team, role, status, password } = req.body;

    try {
        const pool = await sql.connect(dbConfig);
        const request = pool.request()
            .input('userId', sql.Int, userId)
            .input('username', sql.NVarChar, username)
            .input('email', sql.NVarChar, email)
            .input('team', sql.NVarChar, team)
            .input('role', sql.NVarChar, role)
            .input('status', sql.NVarChar, status);

        let updateQuery;
        // ✅ FIXED: Removed 'phone_no = @phone_no' from both UPDATE queries.
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            request.input('password', sql.NVarChar, hashedPassword);
            updateQuery = `
                UPDATE [ksplhrm].[dbo].[User]
                SET username = @username, email = @email, password = @password,
                    team = @team, role = @role, status = @status, updated_at = GETDATE()
                WHERE id = @userId;`;
        } else {
            updateQuery = `
                UPDATE [ksplhrm].[dbo].[User]
                SET username = @username, email = @email,
                    team = @team, role = @role, status = @status, updated_at = GETDATE()
                WHERE id = @userId;`;
        }

        const result = await request.query(updateQuery);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "User not found." });
        }
        res.status(200).json({ message: "User updated successfully" });
    } catch (err) {
        console.error("❌ Error updating user:", err.message);
        res.status(500).json({ message: "Failed to update user", error: err.message });
    }
});

// DELETE a user
router.delete('/users/:id', authMiddleware(['Admin']), async (req, res) => {
    // This part is fine, no changes needed.
    const userId = req.params.id;
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(`DELETE FROM [ksplhrm].[dbo].[User] WHERE id = @userId;`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "User not found." });
        }
        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting user:", err.message);
        res.status(500).json({ message: "Failed to delete user", error: err.message });
    }
});

module.exports = router;
