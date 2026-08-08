const twilio = require("twilio");

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

/**
 * Sends a plain SMS with the OTP code.
 * Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER in .env
 */
async function sendOtpSms(fullPhoneNumber, code) {
  return client.messages.create({
    body: `كود التحقق من نوفا ستوديو: ${code}\nصالح لمدة 5 دقائق.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: fullPhoneNumber, // must be in E.164 format e.g. +201001234567
  });
}

module.exports = { sendOtpSms, client };
