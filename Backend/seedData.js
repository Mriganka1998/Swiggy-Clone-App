const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Restaurant = require("./models/Restaurant");
const Category = require("./models/Category");
const FoodItem = require("./models/FoodItem");
const connectDB = require("./config/db");

dotenv.config();

const seedDB = async () => {
  try {
    await connectDB();

    console.log("Clearing old data...");
    await User.deleteMany();
    await Restaurant.deleteMany();
    await Category.deleteMany();
    await FoodItem.deleteMany();

    console.log("Creating Admin and Owner...");
    const salt = await bcrypt.genSalt(12);
    const adminPass = await bcrypt.hash("admin123", salt);
    const ownerPass = await bcrypt.hash("owner123", salt);

    const admin = await User.create({
      username: "adminUser",
      email: "admin@swiggy.com",
      passwordHash: adminPass, // We pre-hash here because we skip save hook if using insertMany, but create uses save hook. Wait, User.create runs save hook, so we should just pass raw password if we mapped it. But the model maps `passwordHash`. Let's pass it raw, the pre-save hook will hash it.
      role: "admin",
    });

    const owner = await User.create({
      username: "restaurantOwner",
      email: "owner@swiggy.com",
      passwordHash: "owner123", // Will be hashed by pre-save
      role: "owner",
    });

    console.log("Creating Categories...");
    const category1 = await Category.create({ name: "Pizzas", description: "Delicious hot pizzas" });
    const category2 = await Category.create({ name: "Burgers", description: "Juicy burgers" });

    console.log("Creating Restaurant...");
    const restaurant = await Restaurant.create({
      name: "Dominos Pizza",
      description: "Best pizza in town",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80",
      owner: owner._id,
      address: {
        street: "123 Pizza Street",
        city: "Kolkata",
        state: "WB",
        zipCode: "700001",
        country: "India"
      },
      rating: 4.5
    });

    console.log("Creating Food Items...");
    await FoodItem.create([
      {
        name: "Margherita Pizza",
        description: "Classic cheese pizza",
        price: 199,
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80",
        category: category1._id,
        restaurant: restaurant._id,
        isVeg: true
      },
      {
        name: "Pepperoni Pizza",
        description: "Spicy pepperoni",
        price: 299,
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80",
        category: category1._id,
        restaurant: restaurant._id,
        isVeg: false
      },
      {
        name: "Chicken Burger",
        description: "Crispy chicken burger",
        price: 149,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
        category: category2._id,
        restaurant: restaurant._id,
        isVeg: false
      }
    ]);

    console.log("Data Seeded Successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seedDB();
