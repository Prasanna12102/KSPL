const express = require("express");
const router = express.Router();
const sql = require("mssql");
const dbConfig = require("../config/dbConfig"); // Import database configuration

// Define the route for team members with role-based access control
router.get("/api/team-members", async (req, res) => {
  const { team, role } = req.query; // Receive team and role from frontend

  // Validate required parameters
  if (!team || !role) {
    console.error("Missing team or role parameter:", { team, role }); // Debug log
    return res.status(400).json({
      message: "Team and role parameters are required.",
    });
  }

  console.log(`[DEBUG] Received request for team members - Role: ${role}, Team: ${team}`); // Debug log

  try {
    const pool = await sql.connect(dbConfig);
    let query;
    let request = pool.request();

    if (role === "Admin") {
      console.log("[DEBUG] Admin role detected. Fetching all approved users."); // Debug log
      // Admin sees ALL approved users (all teams, all roles)
      query = `
        SELECT
          U.id,
          U.username AS name,
          U.email,
          U.role,
          U.team,
          U.status,
          U.created_at,
          US.shift -- Get shift from UserShifts table
        FROM [ksplhrm].[dbo].[User] U
        LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
        WHERE U.status = 'Approved'
        ORDER BY U.team, U.role, U.username;
      `;
    } else if (role === "Manager") {
      console.log("[DEBUG] Manager role detected. Fetching team members for team:", team); // Debug log
      // Manager sees:
      // 1. All members of their own team (including other managers in the same team)
      // 2. All admins (for hierarchy purposes)
      query = `
        SELECT
          U.id,
          U.username AS name,
          U.email,
          U.role,
          U.team,
          U.status,
          U.created_at,
          US.shift -- Get shift from UserShifts table
        FROM [ksplhrm].[dbo].[User] U
        LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
        WHERE U.status = 'Approved'
        AND (U.team = @team OR U.role = 'Admin')
        ORDER BY
          CASE
            WHEN U.role = 'Admin' THEN 1
            WHEN U.role = 'Manager' THEN 2
            ELSE 3
          END,
          U.username;
      `;
      request.input("team", sql.VarChar, team);
      console.log("[DEBUG] Parameter @team bound for Manager role."); // Debug log
    } else if (role === "User") { // Explicitly check for 'User' role
      console.log("[DEBUG] User role detected. Fetching team members for team:", team); // Debug log
      // Regular User sees:
      // ONLY members of their own team
      query = `
        SELECT
          U.id,
          U.username AS name,
          U.email,
          U.role,
          U.team,
          U.status,
          U.created_at,
          US.shift -- Get shift from UserShifts table
        FROM [ksplhrm].[dbo].[User] U
        LEFT JOIN [ksplhrm].[dbo].[UserShifts] US ON U.id = US.user_id
        WHERE U.status = 'Approved'
        AND U.team = @team
        ORDER BY
          CASE
            WHEN U.role = 'Admin' THEN 1
            WHEN U.role = 'Manager' THEN 2
            ELSE 3
          END,
          U.username;
      `;
      request.input("team", sql.VarChar, team);
      console.log("[DEBUG] Parameter @team bound for User role."); // Debug log
    } else {
      console.warn(`[DEBUG] Unknown role detected: ${role}. Returning no data.`); // Debug log
      return res.status(403).json({ message: "Unauthorized role." });
    }

    console.log(`[DEBUG] Executing query:\n${query}`); // Debug log
    const result = await request.query(query);

    if (result.recordset.length === 0) {
      res.status(200).json({
        message: "No team members found.",
        data: [],
        count: 0,
      });
    } else {
      res.status(200).json({
        message: "Team members retrieved successfully.",
        data: result.recordset,
        count: result.recordset.length,
        userRole: role,
        userTeam: team,
      });
    }
  } catch (error) {
    console.error("Database query error:", error);
    res.status(500).json({
      message: "Server error while fetching team members.",
      error: error.message,
    });
  }
});

// Additional route to get team statistics (optional enhancement)
router.get("/api/team-stats", async (req, res) => {
  const { team, role } = req.query;

  if (!team || !role) {
    console.error("Missing team or role parameter for team-stats:", { team, role }); // Debug log
    return res.status(400).json({
      message: "Team and role parameters are required.",
    });
  }

  console.log(`[DEBUG] Received request for team stats - Role: ${role}, Team: ${team}`); // Debug log

  try {
    const pool = await sql.connect(dbConfig);
    let query;
    let request = pool.request();

    if (role === "Admin") {
      console.log("[DEBUG] Admin role detected for team stats. Fetching stats for all teams."); // Debug log
      // Admin sees stats for all teams
      query = `
        SELECT
          team,
          COUNT(*) as total_members,
          SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as admins,
          SUM(CASE WHEN role = 'Manager' THEN 1 ELSE 0 END) as managers,
          SUM(CASE WHEN role = 'User' THEN 1 ELSE 0 END) as users
        FROM [ksplhrm].[dbo].[User]
        WHERE status = 'Approved'
        GROUP BY team
        ORDER BY team;
      `;
    } else {
      console.log("[DEBUG] Non-Admin role detected for team stats. Fetching stats for team:", team); // Debug log
      // Manager and User see stats only for their team
      query = `
        SELECT
          team,
          COUNT(*) as total_members,
          SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as admins,
          SUM(CASE WHEN role = 'Manager' THEN 1 ELSE 0 END) as managers,
          SUM(CASE WHEN role = 'User' THEN 1 ELSE 0 END) as users
        FROM [ksplhrm].[dbo].[User]
        WHERE status = 'Approved' AND team = @team
        GROUP BY team;
      `;
      request.input("team", sql.VarChar, team);
      console.log("[DEBUG] Parameter @team bound for team stats."); // Debug log
    }

    console.log(`[DEBUG] Executing team stats query:\n${query}`); // Debug log
    const result = await request.query(query);

    res.status(200).json({
      message: "Team statistics retrieved successfully.",
      data: result.recordset,
      userRole: role,
      userTeam: team,
    });
  } catch (error) {
    console.error("Database query error for team stats:", error);
    res.status(500).json({
      message: "Server error while fetching team statistics.",
      error: error.message,
    });
  }
});

module.exports = router;
