// File: routes/shiftRoutes.js
const express = require("express");
const router = express.Router();
const sql = require("mssql");
const dbConfig = require("../config/dbConfig");

// Middleware to check if the user is an Admin (simplified for this example)
// In a real application, this would be part of a robust authentication/authorization middleware
const isAdmin = (req, res, next) => {
  // This is a placeholder. You need to implement proper authentication
  // and get the user's role from a session, JWT, or similar.
  // For demonstration, we'll assume the role is passed in the request body for POST/PUT/DELETE,
  // or you'd integrate with your existing auth system.
  // For now, we'll just allow it, but log a warning.
  console.warn("WARNING: Admin check is simplified. Implement proper auth middleware.");
  // Example of how you might check if user role is available from a session/token:
  // if (req.user && req.user.role === 'Admin') {
  //   next();
  // } else {
  //   res.status(403).json({ message: "Access denied. Admin role required." });
  // }
  next(); // Temporarily allow all for demonstration, replace with actual auth
};

// =====================================================================
// API Endpoints for Master Shifts Management (Admin Only for write ops)
// =====================================================================

// ✅ GET all shifts
router.get("/api/shifts", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query("SELECT id, shift_name FROM [ksplhrm].[dbo].[Shifts] ORDER BY shift_name");
    res.status(200).json({
      message: "Shifts retrieved successfully.",
      data: result.recordset,
    });
  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ POST a new shift (Admin only)
router.post("/api/shifts", isAdmin, async (req, res) => {
  const { shift_name } = req.body;
  if (!shift_name) {
    return res.status(400).json({ message: "Shift name is required." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("shift_name", sql.NVarChar, shift_name)
      .query("INSERT INTO [ksplhrm].[dbo].[Shifts] (shift_name) VALUES (@shift_name); SELECT SCOPE_IDENTITY() AS id;");

    res.status(201).json({
      message: "Shift created successfully.",
      data: { id: result.recordset[0].id, shift_name },
    });
  } catch (error) {
    console.error("Error creating shift:", error);
    if (error.message.includes("Cannot insert duplicate key")) {
      return res.status(409).json({ message: "Shift with this name already exists." });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ PUT (Update) an existing shift (Admin only)
router.put("/api/shifts/:id", isAdmin, async (req, res) => {
  const { id } = req.params;
  const { shift_name } = req.body;

  if (!shift_name) {
    return res.status(400).json({ message: "Shift name is required." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("id", sql.Int, id)
      .input("shift_name", sql.NVarChar, shift_name)
      .query("UPDATE [ksplhrm].[dbo].[Shifts] SET shift_name = @shift_name WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Shift not found." });
    }

    res.status(200).json({ message: "Shift updated successfully." });
  } catch (error) {
    console.error("Error updating shift:", error);
    if (error.message.includes("Cannot insert duplicate key")) {
      return res.status(409).json({ message: "Shift with this name already exists." });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ DELETE a shift (Admin only)
router.delete("/api/shifts/:id", isAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("id", sql.Int, id)
      .query("DELETE FROM [ksplhrm].[dbo].[Shifts] WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Shift not found." });
    }

    res.status(200).json({ message: "Shift deleted successfully." });
  } catch (error) {
    console.error("Error deleting shift:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// =====================================================================
// API Endpoint for Assigning Shifts to Users (Admin Only)
// =====================================================================

// ✅ PUT (Update) or INSERT a user's assigned shift (Admin only)
router.put("/api/admin/users/:userId/assign-shift", isAdmin, async (req, res) => {
  const { userId } = req.params;
  const { shift_name } = req.body; // The name of the shift to assign

  if (!shift_name) {
    return res.status(400).json({ message: "Shift name is required." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();

    // First, check if the shift_name exists in the Shifts table
    const shiftExistsResult = await request
      .input("shift_name_check", sql.NVarChar, shift_name)
      .query("SELECT id FROM [ksplhrm].[dbo].[Shifts] WHERE shift_name = @shift_name_check");

    if (shiftExistsResult.recordset.length === 0) {
      return res.status(404).json({ message: "Assigned shift name does not exist in master shifts list." });
    }

    // Check if the user already has a shift assigned in UserShifts
    const userShiftResult = await request
      .input("userId_check", sql.Int, userId)
      .query("SELECT * FROM [ksplhrm].[dbo].[UserShifts] WHERE user_id = @userId_check");

    if (userShiftResult.recordset.length > 0) {
      // User has an existing shift, update it
      await request
        .input("userId_update", sql.Int, userId)
        .input("shift_name_update", sql.NVarChar, shift_name)
        .query("UPDATE [ksplhrm].[dbo].[UserShifts] SET shift = @shift_name_update WHERE user_id = @userId_update");
      res.status(200).json({ message: `Shift for user ${userId} updated to ${shift_name}.` });
    } else {
      // User does not have an existing shift, insert a new one
      await request
        .input("userId_insert", sql.Int, userId)
        .input("shift_name_insert", sql.NVarChar, shift_name)
        .query("INSERT INTO [ksplhrm].[dbo].[UserShifts] (user_id, shift) VALUES (@userId_insert, @shift_name_insert)");
      res.status(201).json({ message: `Shift ${shift_name} assigned to user ${userId}.` });
    }
  } catch (error) {
    console.error("Error assigning shift to user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

console.log("--- shiftRoutes.js is being loaded ---");

module.exports = router;
