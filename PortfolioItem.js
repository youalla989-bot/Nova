const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: "" },
    descriptionAr: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    images: [{ type: String }],
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PortfolioItem", portfolioSchema);
