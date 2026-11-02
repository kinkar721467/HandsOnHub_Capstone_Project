import nodemailer from "nodemailer";
import config from "../config/config.js";

const emailConfigured = !!(
  config.GOOGLE_USER &&
  config.GOOGLE_CLIENT_ID &&
  config.GOOGLE_CLIENT_SECRET &&
  config.GOOGLE_REFRESH_TOKEN
);

let transporter = null;

if (emailConfigured) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: config.GOOGLE_USER,
      clientId: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
      refreshToken: config.GOOGLE_REFRESH_TOKEN,
    },
  });

  transporter.verify((error) => {
    if (error) {
      console.error("[email] Connection error:", error.message);
    } else {
      console.log("[email] ✅ Email server ready");
    }
  });
} else {
  console.warn(
    "[email] ⚠️  Gmail credentials not set — OTP emails will be logged to console only."
  );
}

export const sendEmail = async (to, subject, text, html) => {
  if (!emailConfigured || !transporter) {
    // Dev fallback: log OTP to console
    console.log(
      `\n📧 [DEV EMAIL]\nTo: ${to}\nSubject: ${subject}\n${text}\n`
    );
    return;
  }
  try {
    const info = await transporter.sendMail({
      from: `"HandsOnHub" <${config.GOOGLE_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log("[email] Sent:", info.messageId);
  } catch (error) {
    console.error("[email] Send error:", error.message);
    // Fallback so dev can still test
    console.log(`\n📧 [FALLBACK EMAIL]\nTo: ${to}\n${text}\n`);
  }
};
