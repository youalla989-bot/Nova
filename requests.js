const express = require("express");
const Request = require("../models/Request");
const { VerifiedPhone } = require("../models/Otp");
const { requireAdmin } = require("../middleware/auth");
const { sendNewRequestEmail } = require("../utils/sendEmail");

const router = express.Router();

/**
 * PUBLIC — POST /api/requests
 * Only accepted if this phone was verified via OTP in the last 15 minutes.
 */
router.post("/", async (req, res) => {
  const { name, phone, countryCode, country, governorate, email, service, details } = req.body;

  if (!name || !phone || !countryCode || !country || !email || !service) {
    return res.status(400).json({ error: "بيانات ناقصة" });
  }

  const fullPhone = `${countryCode}${phone}`.replace(/\s/g, "");
  const verified = await VerifiedPhone.findOne({ phone: fullPhone });
  if (!verified) {
    return res.status(403).json({ error: "لازم تتحقق من رقم الهاتف الأول" });
  }

  const request = await Request.create({
    name,
    phone,
    countryCode,
    country,
    governorate,
    email,
    service,
    details,
    verified: true,
  });

  try {
    await sendNewRequestEmail(request);
    request.emailSent = true;
    await request.save();
  } catch (err) {
    console.error("Email send failed:", err.message);
    // Request is still saved even if the email fails — visible in admin panel regardless
  }

  res.json({ success: true, message: "تم إرسال طلبك بنجاح" });
});

/**
 * ADMIN — GET /api/requests
 */
router.get("/", requireAdmin, async (req, res) => {
  const requests = await Request.find().sort({ createdAt: -1 });
  res.json(requests);
});

/**
 * ADMIN — GET /api/requests/:id
 */
router.get("/:id", requireAdmin, async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) return res.status(404).json({ error: "الطلب مش موجود" });
  res.json(request);
});

module.exports = router;
