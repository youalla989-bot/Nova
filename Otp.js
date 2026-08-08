const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now, expires: 0 }, // auto-cleared via expiresAt logic below
});

// TTL index: Mongo will auto-delete documents once expiresAt has passed
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const verifiedPhoneSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});
verifiedPhoneSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = {
  Otp: mongoose.model("Otp", otpSchema),
  VerifiedPhone: mongoose.model("VerifiedPhone", verifiedPhoneSchema),
};
