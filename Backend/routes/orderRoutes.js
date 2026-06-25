const express = require("express");
const {
  createOrder,
  getOrders,
  updateOrder,
  deleteOrder,
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/")
  .post(protect, createOrder)
  .get(protect, getOrders);

router.route("/:id")
  .put(protect, updateOrder)
  .delete(protect, deleteOrder);

module.exports = router;
