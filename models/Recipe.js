const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
  recipeId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  title: { type: String, required: true },
  chef: { type: String, required: true },
  ingredients: { type: [String], required: true },
  instructions: { type: [String], required: true },
  mealType: {
    type: String,
    enum: ["Breakfast", "Lunch", "Dinner", "Snack"],
    required: true,
  },
  cuisineType: { type: String, required: true },
  prepTime: { type: Number, min: 1, max: 480, required: true },
  difficulty: {
    type: String,
    enum: ["Easy", "Medium", "Hard"],
    required: true,
  },
  servings: { type: Number, min: 1, max: 20, required: true },
  createdDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Recipe", recipeSchema);
