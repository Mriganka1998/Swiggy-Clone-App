const express = require("express");
const {
  createFoodItem,
  getFoodByRestaurant,
  updateFoodItem,
  deleteFoodItem,
} = require("../controllers/foodController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/restaurant/:restaurantId", getFoodByRestaurant);

// Owner routes
router.post("/", protect, authorizeRoles("owner"), createFoodItem);
router.put("/:id", protect, authorizeRoles("owner"), updateFoodItem);
router.delete("/:id", protect, authorizeRoles("owner"), deleteFoodItem);

module.exports = router;
