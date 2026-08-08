const express = require("express");
const PortfolioItem = require("../models/PortfolioItem");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  const items = await PortfolioItem.find({ visible: true }).sort({ order: 1 });
  res.json(items);
});

router.get("/all", requireAdmin, async (req, res) => {
  const items = await PortfolioItem.find().sort({ order: 1 });
  res.json(items);
});

router.post("/", requireAdmin, async (req, res) => {
  const item = await PortfolioItem.create(req.body);
  res.json(item);
});

router.put("/:id", requireAdmin, async (req, res) => {
  const item = await PortfolioItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) return res.status(404).json({ error: "المشروع مش موجود" });
  res.json(item);
});

router.delete("/:id", requireAdmin, async (req, res) => {
  await PortfolioItem.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
