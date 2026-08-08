const express = require("express");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const { Otp, VerifiedPhone } = require("../models/Otp");
const { sendOtpSms } = require("../utils/twilioClient");

const router = express.Router();

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { error: "محاولات كتير لطلب كود التحقق، حاول تاني بعد شوية" },
  keyGenerator: (req) => req.body.phone || req.ip,
});

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000)); // 6 digits
}

/**
 * POST /api/otp/send
 * body: { phone: "+201001234567" }  <- full E.164 number (countryCode + phone combined)
 */
router.post("/send", otpLimiter, async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "رقم الهاتف مطلوب" });

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);

  // Remove any previous unexpired OTPs for this number
  await Otp.deleteMany({ phone });

  await Otp.create({
    phone,
    codeHash,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
  });

  try {
    await sendOtpSms(phone, code);
    res.json({ success: true, message: "تم إرسال كود التحقق" });
  } catch (err) {
    console.error("Twilio send error:", err.message);
    res.status(500).json({ error: "تعذر إرسال الرسالة، تأكد من الرقم وحاول تاني" });
  }
});

/**
 * POST /api/otp/verify
 * body: { phone, code }
 */
router.post("/verify", async (req, res) => {
  const { phone, code } = req.body;
  if (!phone || !code) return res.status(400).json({ error: "بيانات ناقصة" });

  const record = await Otp.findOne({ phone }).sort({ createdAt: -1 });
  if (!record) {
    return res.status(400).json({ error: "لا يوجد كود صالح، اطلب كود جديد" });
  }

  if (record.attempts >= 5) {
    return res.status(429).json({ error: "محاولات كتير، اطلب كود جديد" });
  }

  const match = await bcrypt.compare(code, record.codeHash);
  if (!match) {
    record.attempts += 1;
    await record.save();
    return res.status(400).json({ error: "الكود غلط" });
  }

  await Otp.deleteMany({ phone }); // consume it

  // Mark this phone as verified for the next 15 minutes so /api/requests can trust it
  await VerifiedPhone.findOneAndUpdate(
    { phone },
    { phone, expiresAt: new Date(Date.now() + 15 * 60 * 1000) },
    { upsert: true }
  );

  res.json({ success: true, verified: true });
});

module.exports = router;
