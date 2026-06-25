const express = require("express");
const {
  registerUser,
  loginUser,
  getMe,
  getAllUsers,
  toggleUserStatus,
} = require("../controllers/authController");
const { protect, authorizeRoles, adminSecret } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

// Admin only routes
router.get("/users", protect, authorizeRoles("admin"), adminSecret, getAllUsers);
router.put("/users/:id/toggle", protect, authorizeRoles("admin"), adminSecret, toggleUserStatus);

module.exports = router;
