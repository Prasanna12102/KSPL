const jwt = require("jsonwebtoken");
const sql = require("mssql");
const dbConfig = require("../config/dbConfig"); // Adjust path

const authMiddleware = (requiredRoles = []) => {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access denied. No token provided or malformed." });
    }

    const token = authHeader.split(" ")[1];
    const secretKey = process.env.JWT_SECRET || "your-secret-key";

    try {
      // Verify token and attach user info
      const decoded = jwt.verify(token, secretKey);
      req.user = decoded;  // Full payload (id, role, etc.)
      req.userId = decoded.id;  // Convenience

      // Fetch role, status, AND TEAM from DB
      const pool = await sql.connect(dbConfig);
      const result = await pool.request()
        .input("userId", sql.Int, req.userId)
        .query("SELECT role, status, team FROM [ksplhrm].[dbo].[User] WHERE id = @userId"); // <--- ADDED 'team' HERE!

      if (!result.recordset.length) {
        return res.status(404).json({ message: "User not found." });
      }

      const { role, status, team } = result.recordset[0]; // <--- ADDED 'team' HERE!
      req.userRole = role;
      req.userTeam = team; // <--- ADDED THIS LINE!

      // Status check: non-admins must be approved
      if (role !== "Admin" && status !== "Approved") {
        return res.status(403).json({ message: "Account not approved or active." });
      }

      // Role check
      if (requiredRoles.length > 0 && !requiredRoles.includes(role)) {
        return res.status(403).json({ message: "Access denied. Insufficient role." });
      }

      next();

    } catch (error) {
      console.error("Auth error:", error);

      if (error.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Token expired. Please log in again." });
      } else if (error.name === "JsonWebTokenError") {
        return res.status(401).json({ message: "Invalid token." });
      } else {
        return res.status(500).json({ message: "Internal server error during authentication." });
      }
    }
  };
};

module.exports = authMiddleware;
