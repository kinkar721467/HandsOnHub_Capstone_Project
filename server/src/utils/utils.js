export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const emailBase = (content) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { margin: 0; padding: 0; background: #0d0a2e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .wrap { max-width: 480px; margin: 40px auto; background: #13103a; border-radius: 16px; border: 1px solid rgba(255,255,255,0.08); overflow: hidden; }
    .header { background: linear-gradient(135deg, #6d28d9, #4f46e5); padding: 28px 32px; text-align: center; }
    .logo { color: #fff; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
    .body { padding: 32px; color: #c4b5fd; font-size: 14px; line-height: 1.6; }
    .code { background: rgba(109,40,217,0.2); border: 1px solid rgba(109,40,217,0.4); border-radius: 12px; text-align: center; padding: 20px; margin: 24px 0; }
    .code span { display: block; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #fff; font-family: monospace; }
    .note { color: #6b6b8d; font-size: 12px; margin-top: 24px; }
    .footer { text-align: center; padding: 20px 32px; border-top: 1px solid rgba(255,255,255,0.06); color: #4b4b6b; font-size: 12px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div class="logo">HandsOn<span style="color:#c4b5fd">Hub</span></div>
    </div>
    <div class="body">${content}</div>
    <div class="footer">© 2024 HandsOnHub. This email was sent automatically.</div>
  </div>
</body>
</html>`;

export function getOtpHtml(otp, username = "") {
  const greeting = username ? `<p>Hi <strong style="color:#fff">${username}</strong>,</p>` : "<p>Hi there,</p>";
  return emailBase(`
    ${greeting}
    <p>Thanks for signing up! Please verify your email address using the code below:</p>
    <div class="code"><span>${otp}</span></div>
    <p>Enter this code on the verification screen. It expires in <strong style="color:#fff">10 minutes</strong>.</p>
    <p class="note">If you didn't create an account, you can safely ignore this email.</p>
  `);
}

export function getResetPasswordHtml(token, username = "") {
  const greeting = username ? `<p>Hi <strong style="color:#fff">${username}</strong>,</p>` : "<p>Hi there,</p>";
  return emailBase(`
    ${greeting}
    <p>We received a request to reset your password. Use the code below:</p>
    <div class="code"><span>${token}</span></div>
    <p>Enter this code on the password reset screen. It expires in <strong style="color:#fff">10 minutes</strong>.</p>
    <p class="note">If you didn't request this, please ignore this email. Your password won't change.</p>
  `);
}
