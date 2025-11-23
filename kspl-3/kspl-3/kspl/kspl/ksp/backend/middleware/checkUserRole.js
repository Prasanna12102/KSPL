
const sql = require('mssql');
const dbConfig = require('../config/dbConfig');

const checkUserRole = async (req, res, next) => {
  try {
    const { userId } = req.headers; // Assuming userId is passed in headers
    if (!userId) return res.status(400).json({ message: "User ID is required." });

    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("userId", sql.Int, userId)
      .query(`
        SELECT role FROM [ksplhrm].[dbo].[User] WHERE id = @userId
      `);

    if (result.recordset.length === 0 || result.recordset[0].role !== "user") {
      return res.status(403).json({ message: "Access denied. User role required." });
    }

    next();
  } catch (error) {
    console.error("Error checking user role:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = checkUserRole;
