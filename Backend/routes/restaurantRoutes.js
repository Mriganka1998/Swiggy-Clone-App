const express = require("express");
const {
  createRestaurant,
  getRestaurants,
  getAdminRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
  createRestaurantAsAdmin,
} = require("../controllers/restaurantController");
const { protect, authorizeRoles, adminSecret } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);

// Owner routes
router.post("/", protect, authorizeRoles("owner"), createRestaurant);
router.put("/:id", protect, authorizeRoles("owner"), updateRestaurant);

// Admin routes
router.get("/admin/all", protect, authorizeRoles("admin"), adminSecret, getAdminRestaurants);
router.post("/admin", protect, authorizeRoles("admin"), adminSecret, createRestaurantAsAdmin);
router.delete("/:id", protect, authorizeRoles("admin"), adminSecret, deleteRestaurant);

module.exports = router;
