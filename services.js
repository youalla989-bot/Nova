const express = require("express");
const Service = require("../models/Service");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// PUBLIC — only visible services, in order
router.get("/", async (req, res) => {
  const services = await Service.find({ visible: true }).sort({ order: 1 });
  res.json(services);
});

// ADMIN — all services including hidden ones
router.get("/all", requireAdmin, async (req, res) => {
  const services = await Service.find().sort({ order: 1 });
  res.json(services);
});

router.post("/", requireAdmin, async (req, res) => {
  const service = await Service.create(req.body);
  res.json(service);
});

router.put("/:id", requireAdmin, async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!service) return res.status(404).json({ error: "الخدمة مش موجودة" });
  res.json(service);
});

router.delete("/:id", requireAdmin, async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
