const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    countryCode: { type: String, required: true },
    country: { type: String, required: true },
    governorate: { type: String },
    email: { type: String, required: true },
    service: { type: String, required: true },
    details: { type: String },
    verified: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
