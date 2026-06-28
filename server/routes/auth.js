import express from "express";
import User from "../models/User.js";
import protect from "../middleware/auth.js";

const router = express.Router();

// Get current user (Mongo profile linked to Clerk)
router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
});

// Update profile
router.put("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name || user.name;
    user.avatar = req.body.avatar || user.avatar;

    const updated = await user.save();
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      avatar: updated.avatar,
      balance: updated.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reset account (paper trading reset)
router.post("/reset", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.balance = 100000;
    user.holdings = [];
    user.totalTrades = 0;
    user.profitableTrades = 0;
    user.totalPnL = 0;
    user.xp = 50;
    user.level = 1;
    await user.save();
    res.json({ message: "Account reset successfully", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;