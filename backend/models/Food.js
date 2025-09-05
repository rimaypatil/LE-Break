// backend/models/Food.js
import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    image: { type: String },
  },
  
  { timestamps: true }
);

const Food = mongoose.model("Food", foodSchema);
export default Food;
