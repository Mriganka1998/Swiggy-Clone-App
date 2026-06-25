const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Order = require("../models/Order");
const Category = require("../models/Category");

const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalRestaurants = await Restaurant.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCategories = await Category.countDocuments();
    
    const deliveredOrders = await Order.countDocuments({ status: "Delivered" });
    const pendingOrders = await Order.countDocuments({ status: "Pending" });

    // Revenue calculation from delivered orders
    const orders = await Order.find({ status: "Delivered" });
    const revenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);

    // Generate mock chart data for Orders over the last 6 months
    const chartData = [
      { name: "Jan", Orders: 120, Revenue: 1800 },
      { name: "Feb", Orders: 150, Revenue: 2200 },
      { name: "Mar", Orders: 180, Revenue: 2600 },
      { name: "Apr", Orders: 210, Revenue: 3100 },
      { name: "May", Orders: 250, Revenue: 3800 },
      { name: "Jun", Orders: Math.max(320, totalOrders), Revenue: Math.max(4800, revenue) },
    ];

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalRestaurants,
        totalOrders,
        totalCategories,
        deliveredOrders,
        pendingOrders,
        revenue,
        chartData
      },
    });
  } catch (error) {
    console.error("Error in getAdminStats:", error);
    res.status(500).json({ success: false, message: "Server error fetching stats" });
  }
};

module.exports = {
  getAdminStats,
};
