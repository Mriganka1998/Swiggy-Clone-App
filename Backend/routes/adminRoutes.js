const express = require("express");
const { getAdminStats } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Route to get admin dashboard statistics
router.get("/stats", protect, getAdminStats);

module.exports = router;
