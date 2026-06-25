const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const FoodItem = require("../models/FoodItem");

// POST: Create Order (User)
const createOrder = async (req, res) => {
  try {
    const { restaurant, items, totalAmount, deliveryAddress, paymentMethod } = req.body;
    
    // items should be array of { foodItem: id, name, quantity, price }
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "No order items" });
    }

    const order = await Order.create({
      user: req.user._id,
      restaurant,
      items,
      totalAmount,
      deliveryAddress,
      paymentMethod,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET: Read Orders (Dynamic based on Role)
const getOrders = async (req, res) => {
  try {
    const role = req.user.role;
    
    if (role === "admin") {
      // Admin sees all orders
      const orders = await Order.find()
        .populate("user", "username email")
        .populate("restaurant", "name")
        .sort("-createdAt");
      return res.json(orders);
    } 
    
    if (role === "owner") {
      // Owner sees only their restaurant's orders
      const restaurant = await Restaurant.findOne({ owner: req.user._id });
      if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found for this owner" });
      }
      const orders = await Order.find({ restaurant: restaurant._id })
        .populate("user", "username phone")
        .sort("-createdAt");
      return res.json(orders);
    }
    
    // Default: User sees their own orders
    const orders = await Order.find({ user: req.user._id })
      .populate("restaurant", "name image")
      .sort("-createdAt");
    res.json(orders);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT: Update Order Status (Owner, Admin)
const updateOrder = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;
    const role = req.user.role;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (role === "owner") {
      const restaurant = await Restaurant.findOne({ owner: req.user._id });
      if (!restaurant || order.restaurant.toString() !== restaurant._id.toString()) {
        return res.status(403).json({ error: "Not authorized to update this order" });
      }
    } else if (role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    order.status = status || order.status;
    await order.save();
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE: Cancel/Delete Order (User, Admin)
const deleteOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    const role = req.user.role;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (role === "user") {
      // User can only cancel their own pending order
      if (order.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Not authorized" });
      }
      if (order.status !== "Pending") {
        return res.status(400).json({ error: "Cannot cancel order after it starts preparing" });
      }
      order.status = "Cancelled";
      await order.save();
      return res.json({ message: "Order cancelled", order });
    } else if (role === "admin") {
      // Admin can completely delete it or cancel it
      await order.deleteOne();
      return res.json({ message: "Order deleted by admin" });
    }

    res.status(403).json({ error: "Not authorized" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  updateOrder,
  deleteOrder,
};
