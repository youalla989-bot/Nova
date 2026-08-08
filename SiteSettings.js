const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: "main", unique: true },
    content: {
      siteName: { type: String, default: "نوفا ستوديو" },
      heroTitleAr: String,
      heroTitleEn: String,
      heroSubAr: String,
      heroSubEn: String,
      aboutAr: String,
      aboutEn: String,
    },
    contact: {
      whatsapp: String,
      email: String,
      instagram: String,
      facebook: String,
    },
    theme: {
      primary: { type: String, default: "#F5B700" },
      secondary: { type: String, default: "#14120F" },
      background: { type: String, default: "#FFFFFF" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);
