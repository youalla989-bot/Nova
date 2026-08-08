const express = require("express");
const SiteSettings = require("../models/SiteSettings");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne({ singleton: "main" });
  if (!settings) settings = await SiteSettings.create({ singleton: "main" });
  return settings;
}

// PUBLIC — the live site reads this to render content/contact/theme
router.get("/", async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json(settings);
});

// ADMIN — update any part of it
router.put("/", requireAdmin, async (req, res) => {
  const settings = await getOrCreateSettings();
  Object.assign(settings, req.body);
  await settings.save();
  res.json(settings);
});

module.exports = router;
