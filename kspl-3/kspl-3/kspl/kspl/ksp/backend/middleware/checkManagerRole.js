const sql = require('mssql');
const dbConfig = require('../config/dbConfig');

const checkManagerRole = async (req, res, next) => {
  try {
    const { userId } = req.headers; // Assuming userId is passed in headers
    if (!userId) return res.status(400).json({ message: "User ID is required." });

    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("userId", sql.Int, userId)
      .query(`
        SELECT role FROM [ksplhrm].[dbo].[User] WHERE id = @userId
      `);

    if (result.recordset.length === 0 || result.recordset[0].role !== "manager") {
      return res.status(403).json({ message: "Access denied. Manager role required." });
    }

    next();
  } catch (error) {
    console.error("Error checking manager role:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = checkManagerRole;
