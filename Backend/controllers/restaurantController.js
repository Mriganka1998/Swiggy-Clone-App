const Restaurant = require("../models/Restaurant");

// Create Restaurant (Owner only)
const createRestaurant = async (req, res) => {
  try {
    const { name, description, image, address } = req.body;
    
    // Check if owner already has a restaurant (optional rule, but standard for swiggy clone)
    const existing = await Restaurant.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(400).json({ error: "Owner already has a restaurant" });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      image,
      address,
      owner: req.user._id,
    });
    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Restaurants (Public/Admin)
const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isActive: true }).populate("owner", "username email");
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Restaurants - Admin (including inactive)
const getAdminRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().populate("owner", "username email");
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Restaurant By ID
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate("owner", "username email");
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Restaurant (Owner only)
const updateRestaurant = async (req, res) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
    
    // Check ownership
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized to update this restaurant" });
    }

    restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Restaurant (Admin only)
const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });

    await restaurant.deleteOne();
    res.json({ message: "Restaurant removed" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create Restaurant as Admin (Creates owner if doesn't exist)
const createRestaurantAsAdmin = async (req, res) => {
  try {
    const { name, description, image, address, ownerName, ownerEmail, ownerPassword } = req.body;
    
    const User = require("../models/User");
    let owner = await User.findOne({ email: ownerEmail });
    
    if (!owner) {
      owner = await User.create({
        username: ownerName || "NewOwner",
        email: ownerEmail,
        passwordHash: ownerPassword || "owner123",
        role: "owner"
      });
    }

    const existingRes = await Restaurant.findOne({ owner: owner._id });
    if (existingRes) {
      return res.status(400).json({ error: "This owner already has a restaurant assigned." });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      image,
      address,
      owner: owner._id,
    });
    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createRestaurant,
  getRestaurants,
  getAdminRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
  createRestaurantAsAdmin,
};
