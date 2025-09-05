// backend/routes/foodRoutes.js
import express from "express";
import Food from "../models/Food.js";

const router = express.Router();

router.get("/api/foods/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id); // ✅ Correct
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
// 🔎 Search route
router.get("/search", async (req, res) => {
  try {
    const query = req.query.q || "";
    const foods = await Food.find({
      name: { $regex: query, $options: "i" } // case-insensitive search
    });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// existing routes...
router.get("/", async (req, res) => {
  const foods = await Food.find();
  res.json(foods);
});

// Create a new food
router.post("/", async (req, res) => {
  try {
    const { name, description, price, image } = req.body;

    // Simple validation
    if (!name || !price) {
      return res.status(400).json({ error: "Name and price are required" });
    }

    const newFood = new Food({ name, description, price, image });
    const savedFood = await newFood.save();

    res.status(201).json(savedFood);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
