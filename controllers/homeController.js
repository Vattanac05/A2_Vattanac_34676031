const User = require("../models/User");
const Recipe = require("../models/Recipe");
const Inventory = require("../models/Inventory");

exports.getHomepage = async (req, res) => {
  try {
    const sessionUserId = req.session.userId;
    const fullName = req.session.fullname;
    const email = req.session.email;

    const totalUsers = await User.countDocuments({});

    const totalRecipes = await Recipe.countDocuments({ userId: sessionUserId });
    const totalInventoryItems = await Inventory.countDocuments({
      userId: sessionUserId,
    });

    const cuisines = await Recipe.distinct("cuisineType", {
      userId: sessionUserId,
    });
    const totalCuisines = cuisines.length;

    const agg = await Inventory.aggregate([
      { $match: { userId: sessionUserId } },
      { $group: { _id: null, total: { $sum: "$cost" } } },
    ]);
    const inventoryValue = agg.length
      ? Math.round(agg[0].total * 100) / 100
      : 0;

    res.render("homepage", {
      totalRecipes,
      totalInventoryItems,
      inventoryValue,
      totalCuisines,
      userName: fullName || "User",
      userId: sessionUserId,
      email,
      totalUsers,
    });
  } catch (err) {
    console.error("Homepage error:", err);
    res.status(500).json({ success: false, message: "Something went wrong!" });
  }
};
