const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Sends the formatted "new request" email to the studio owner.
 */
async function sendNewRequestEmail(request) {
  const html = `
    <div dir="rtl" style="font-family: Tajawal, Arial, sans-serif; max-width:560px; margin:auto;">
      <h2 style="color:#14120F;">طلب جديد — Nova Studio</h2>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr><td style="padding:8px 0; color:#6E655A;">الاسم</td><td style="font-weight:bold;">${request.name}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">رقم الهاتف</td><td style="font-weight:bold;">${request.countryCode} ${request.phone}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">الدولة</td><td>${request.country}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">المحافظة</td><td>${request.governorate || "-"}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">البريد</td><td>${request.email}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">الخدمة</td><td>${request.service}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">تفاصيل المشروع</td><td>${request.details || "-"}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">وقت الإرسال</td><td>${new Date(request.createdAt).toLocaleString("ar-EG")}</td></tr>
        <tr><td style="padding:8px 0; color:#6E655A;">حالة التحقق من الهاتف</td><td style="color:green; font-weight:bold;">Verified ✅</td></tr>
      </table>
    </div>
  `;

  await transporter.sendMail({
    from: `"Nova Studio" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFY_EMAIL,
    subject: `طلب جديد — ${request.service} (${request.name})`,
    html,
  });
}

module.exports = { sendNewRequestEmail };
