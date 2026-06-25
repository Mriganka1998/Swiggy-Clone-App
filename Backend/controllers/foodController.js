const FoodItem = require("../models/FoodItem");
const Restaurant = require("../models/Restaurant");

// Create Food Item (Owner only)
const createFoodItem = async (req, res) => {
  try {
    const { name, description, price, image, category, isAvailable, isVeg } = req.body;
    
    // Find owner's restaurant
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ error: "You do not own a restaurant yet" });
    }

    const foodItem = await FoodItem.create({
      name,
      description,
      price,
      image,
      category,
      restaurant: restaurant._id,
      isAvailable,
      isVeg,
    });
    
    res.status(201).json(foodItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Food Items by Restaurant
const getFoodByRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const foodItems = await FoodItem.find({ restaurant: restaurantId }).populate("category", "name");
    res.json(foodItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Food Item (Owner only)
const updateFoodItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(403).json({ error: "Not authorized" });
    }

    let foodItem = await FoodItem.findOne({ _id: req.params.id, restaurant: restaurant._id });
    if (!foodItem) {
      return res.status(404).json({ error: "Food item not found or you don't have permission" });
    }

    foodItem = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Food Item (Owner only)
const deleteFoodItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const foodItem = await FoodItem.findOne({ _id: req.params.id, restaurant: restaurant._id });
    if (!foodItem) {
      return res.status(404).json({ error: "Food item not found or you don't have permission" });
    }

    await foodItem.deleteOne();
    res.json({ message: "Food item removed" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createFoodItem,
  getFoodByRestaurant,
  updateFoodItem,
  deleteFoodItem,
};
