const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const sql = require("mssql");
const nodemailer = require("nodemailer");
const dbConfig = require("../config/dbConfig"); // Adjust path as needed

const router = express.Router();

/**
 * Signup: Creates user with Pending status + notifies admin
 */
router.post("/signup", async (req, res) => {
  const { username, email, password, team, role } = req.body;

  if (!username || !email || !password || !team || !role) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const pool = await sql.connect(dbConfig);

    const userResult = await pool.request()
      .input("username", sql.NVarChar, username)
      .input("email", sql.NVarChar, email)
      .input("password", sql.NVarChar, hashedPassword)
      .input("team", sql.NVarChar, team)
      .input("role", sql.NVarChar, role)
      .query(`
        INSERT INTO [ksplhrm].[dbo].[User]
        (username, email, password, team, role, status, created_at)
        OUTPUT INSERTED.id
        VALUES (@username, @email, @password, @team, @role, 'Pending', GETDATE())
      `);

    const userId = userResult.recordset[0]?.id;
    if (!userId) {
      return res.status(500).json({ message: "Error creating user." });
    }

    await pool.request()
      .input("message", sql.NVarChar, `New user signup: ${username}`)
      .input("user_id", sql.Int, userId)
      .input("status", sql.NVarChar, "Unread")
      .query(`
        INSERT INTO [ksplhrm].[dbo].[Notifications]
        (message, user_id, status, created_at)
        VALUES (@message, @user_id, @status, GETDATE())
      `);

    res.status(201).json({ message: "Signup successful. Awaiting admin approval." });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Error during signup." });
  }
});

/**
 * Login: Authenticates user, generates JWT
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT * FROM [ksplhrm].[dbo].[User] WHERE email = @email");

    const user = result.recordset[0];
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role !== "Admin" && user.status !== "Approved") {
      return res.status(403).json({ message: "Account not approved yet." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "YOUR_JWT_SECRET",
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      role: user.role,
      id: user.id,
      team: user.team
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login." });
  }
});

/**
 * Forgot Password: Sends reset link via email
 */
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT id FROM [ksplhrm].[dbo].[User] WHERE email = @email");

    if (!result.recordset.length) {
      return res.status(404).json({ message: "User not found." });
    }

    const userId = result.recordset[0].id;
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET || "YOUR_JWT_SECRET", { expiresIn: "1h" });
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      to: email,
      subject: "Password Reset Request",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password. This link is valid for 1 hour.</p>`,
    });

    res.json({ message: "Password reset link sent to your email." });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Server error." });
  }
});

/**
 * Reset Password: Updates password using token
 */
router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "YOUR_JWT_SECRET");
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("id", sql.Int, decoded.id)
      .input("password", sql.NVarChar, hashedPassword)
      .query("UPDATE [ksplhrm].[dbo].[User] SET password = @password WHERE id = @id");

    res.json({ message: "Password successfully updated." });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(400).json({ message: "Invalid or expired token." });
  }
});

module.exports = router;
