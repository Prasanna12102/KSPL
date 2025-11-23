const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware"); // Adjust path

// Manager or Admin routes
router.get("/manager/team-members", authMiddleware(["Manager", "Admin"]), async (req, res) => {
  // Logic to fetch team members for the manager (accessible by Manager or Admin)
  res.json({ message: "Manager: Team members data", userRole: req.userRole });
});

router.post("/manager/approve-leave/:id", authMiddleware(["Manager", "Admin"]), async (req, res) => {
  // Logic to approve leave requests (accessible by Manager or Admin)
  res.json({ message: `Manager: Leave request ${req.params.id} approved`, userRole: req.userRole });
});

// Add more manager-specific routes here, always applying authMiddleware(["Manager", "Admin"])

module.exports = router;


