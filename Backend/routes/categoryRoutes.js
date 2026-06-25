const express = require("express");
const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");
const { protect, authorizeRoles, adminSecret } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getCategories);

// Admin routes
router.post("/", protect, authorizeRoles("admin"), adminSecret, createCategory);
router.put("/:id", protect, authorizeRoles("admin"), adminSecret, updateCategory);
router.delete("/:id", protect, authorizeRoles("admin"), adminSecret, deleteCategory);

module.exports = router;
