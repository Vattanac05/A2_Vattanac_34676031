const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema({
  inventoryId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  ingredientName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true },
  category: { type: String, required: true },
  purchaseDate: { type: Date, required: true },
  expirationDate: { type: Date, required: true },
  location: { type: String, required: true },
  cost: { type: Number, required: true },
  createdDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Inventory", inventorySchema);
