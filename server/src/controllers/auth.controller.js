import userModel    from "../models/user.model.js";
import sessionModel  from "../models/session.model.js";
import otpModel      from "../models/otp.model.js";
import crypto        from "crypto";
import jwt           from "jsonwebtoken";
import config        from "../config/config.js";
import { sendEmail } from "../services/email.service.js";
import { generateOtp, getOtpHtml, getResetPasswordHtml } from "../utils/utils.js";

const isProd = process.env.NODE_ENV === "production";

/* ─────────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────────── */
function hashString(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function setCookies(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure:   isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge:   7 * 24 * 60 * 60 * 1000,   // 7 days
  });
}

async function createSession(userId, req) {
  const refreshToken     = jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: "7d" });
  const refreshTokenHash = hashString(refreshToken);

  const session = await sessionModel.create({
    user:             userId,
    refreshTokenHash,
    ip:               req.ip       || "",
    userAgent:        req.headers["user-agent"] || "",
  });

  const accessToken = jwt.sign(
    { id: userId, sessionId: session._id },
    config.JWT_SECRET,
    { expiresIn: "15m" }
  );

  return { refreshToken, accessToken, session };
}

/* ─────────────────────────────────────────────────────────────────
   REGISTER  (email + password)
───────────────────────────────────────────────────────────────── */
export async function register(req, res) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const existing = await userModel.findOne({
      $or: [
        { username: { $regex: new RegExp(`^${username}$`, "i") } },
        { email: email.toLowerCase() },
      ],
    });

    if (existing) {
      if (existing.email === email.toLowerCase()) {
        // If they signed up with OAuth before, guide them
        if (existing.provider !== "local") {
          return res.status(409).json({
            message: `This email is linked to ${existing.provider} login. Please sign in with ${existing.provider}.`,
          });
        }
        return res.status(409).json({ message: "An account with this email already exists." });
      }
      return res.status(409).json({ message: "This username is already taken." });
    }

    const hashedPassword = hashString(password);
    const user = await userModel.create({
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
      provider: "local",
    });

    // Send OTP
    const otp     = generateOtp();
    const otpHash = hashString(otp);
    await otpModel.create({ email: email.toLowerCase(), user: user._id, otpHash });
    await sendEmail(
      email,
      "HandsOnHub — Verify your email",
      `Your OTP verification code is: ${otp}  (valid for 10 minutes)`,
      getOtpHtml(otp, username)
    );

    return res.status(201).json({
      message: "Account created! Check your email for the verification code.",
      user: { username: user.username, email: user.email, verified: false },
    });
  } catch (err) {
    console.error("[register]", err);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   LOGIN  (email + password)
───────────────────────────────────────────────────────────────── */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await userModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // User signed up with OAuth — they have no real password
    if (user.provider !== "local") {
      return res.status(401).json({
        message: `This account was created with ${user.provider}. Please sign in using ${user.provider}, or use "Forgot Password" to set a password.`,
      });
    }

    if (!user.verified) {
      return res.status(401).json({
        message: "Please verify your email before logging in. Check your inbox for the OTP.",
      });
    }

    const hashedPassword = hashString(password);
    if (hashedPassword !== user.password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const { refreshToken, accessToken } = await createSession(user._id, req);
    setCookies(res, refreshToken);

    return res.status(200).json({
      message: "Logged in successfully!",
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, provider: user.provider },
      accessToken,
    });
  } catch (err) {
    console.error("[login]", err);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   VERIFY EMAIL (OTP)
───────────────────────────────────────────────────────────────── */
export async function verifyEmail(req, res) {
  try {
    const { otp, email } = req.body;
    if (!otp || !email) {
      return res.status(400).json({ message: "OTP and email are required." });
    }

    const otpHash = hashString(otp);
    const otpDoc  = await otpModel.findOne({ email: email.toLowerCase(), otpHash });

    if (!otpDoc) {
      return res.status(400).json({ message: "Invalid or expired verification code." });
    }

    const user = await userModel.findByIdAndUpdate(
      otpDoc.user,
      { verified: true },
      { new: true }
    );

    await otpModel.deleteMany({ user: otpDoc.user });

    // Auto-login: create session so the user lands on dashboard immediately
    const { refreshToken, accessToken } = await createSession(user._id, req);
    setCookies(res, refreshToken);

    return res.status(200).json({
      message: "Email verified! Welcome to HandsOnHub 🎉",
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, provider: user.provider, verified: true },
      accessToken,
    });
  } catch (err) {
    console.error("[verifyEmail]", err);
    return res.status(500).json({ message: "Verification failed. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   FORGOT PASSWORD  — step 1: send reset OTP
───────────────────────────────────────────────────────────────── */
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await userModel.findOne({ email: email.toLowerCase() });

    // Always respond 200 to prevent email enumeration
    if (!user) {
      return res.status(200).json({
        message: "If that email exists, a reset code has been sent.",
      });
    }

    // Generate a secure reset token (6-digit OTP style for UX)
    const resetToken = generateOtp();
    const resetHash  = hashString(resetToken);
    const expiry     = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await userModel.findByIdAndUpdate(user._id, {
      passwordResetToken:  resetHash,
      passwordResetExpiry: expiry,
    });

    await sendEmail(
      email,
      "HandsOnHub — Password Reset Code",
      `Your password reset code is: ${resetToken}  (valid for 10 minutes)`,
      getResetPasswordHtml(resetToken, user.username)
    );

    return res.status(200).json({
      message: "If that email exists, a reset code has been sent.",
    });
  } catch (err) {
    console.error("[forgotPassword]", err);
    return res.status(500).json({ message: "Failed to send reset email. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   RESET PASSWORD  — step 2: set new password with token
───────────────────────────────────────────────────────────────── */
export async function resetPassword(req, res) {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ message: "Email, token, and new password are required." });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const tokenHash = hashString(token);
    const user = await userModel.findOne({
      email:               email.toLowerCase(),
      passwordResetToken:  tokenHash,
      passwordResetExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset code." });
    }

    const hashedPassword = hashString(newPassword);

    await userModel.findByIdAndUpdate(user._id, {
      password:            hashedPassword,
      provider:            "local",    // allow email/pass login after reset
      verified:            true,       // ensure verified
      passwordResetToken:  null,
      passwordResetExpiry: null,
    });

    // Revoke all existing sessions for security
    await sessionModel.updateMany({ user: user._id, revoked: false }, { revoked: true });

    return res.status(200).json({ message: "Password reset successfully! You can now sign in." });
  } catch (err) {
    console.error("[resetPassword]", err);
    return res.status(500).json({ message: "Password reset failed. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   RESEND OTP
───────────────────────────────────────────────────────────────── */
export async function resendOtp(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await userModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(200).json({ message: "If that account exists, a new code was sent." });
    }
    if (user.verified) {
      return res.status(400).json({ message: "This account is already verified." });
    }

    await otpModel.deleteMany({ user: user._id });

    const otp     = generateOtp();
    const otpHash = hashString(otp);
    await otpModel.create({ email: email.toLowerCase(), user: user._id, otpHash });
    await sendEmail(
      email,
      "HandsOnHub — Verify your email",
      `Your new OTP verification code is: ${otp}  (valid for 10 minutes)`,
      getOtpHtml(otp, user.username)
    );

    return res.status(200).json({ message: "A new verification code has been sent." });
  } catch (err) {
    console.error("[resendOtp]", err);
    return res.status(500).json({ message: "Failed to resend OTP. Please try again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   GET ME  (protected — requires valid Bearer token)
───────────────────────────────────────────────────────────────── */
export async function getMe(req, res) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided." });
    }
    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, config.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired token." });
    }

    const user = await userModel.findById(decoded.id).select("-password -passwordResetToken -passwordResetExpiry");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      user: {
        id:       user._id,
        username: user.username,
        email:    user.email,
        avatar:   user.avatar,
        provider: user.provider,
        verified: user.verified,
      },
    });
  } catch (err) {
    console.error("[getMe]", err);
    return res.status(500).json({ message: "Failed to fetch user." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   REFRESH TOKEN
───────────────────────────────────────────────────────────────── */
export async function refreshToken(req, res) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "No refresh token." });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired session. Please sign in again." });
    }

    const tokenHash = hashString(token);
    const session   = await sessionModel.findOne({ refreshTokenHash: tokenHash, revoked: false });
    if (!session) {
      return res.status(401).json({ message: "Session expired or revoked. Please sign in again." });
    }

    // Rotate refresh token (token rotation for security)
    const newRefreshToken     = jwt.sign({ id: decoded.id }, config.JWT_SECRET, { expiresIn: "7d" });
    const newRefreshTokenHash = hashString(newRefreshToken);
    const accessToken         = jwt.sign(
      { id: decoded.id, sessionId: session._id },
      config.JWT_SECRET,
      { expiresIn: "15m" }
    );

    session.refreshTokenHash = newRefreshTokenHash;
    await session.save();

    setCookies(res, newRefreshToken);

    return res.status(200).json({ accessToken });
  } catch (err) {
    console.error("[refreshToken]", err);
    return res.status(401).json({ message: "Session error. Please sign in again." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   LOGOUT
───────────────────────────────────────────────────────────────── */
export async function logout(req, res) {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const tokenHash = hashString(token);
      await sessionModel.findOneAndUpdate(
        { refreshTokenHash: tokenHash },
        { revoked: true }
      );
    }
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure:   isProd,
      sameSite: isProd ? "strict" : "lax",
    });
    return res.status(200).json({ message: "Logged out successfully." });
  } catch (err) {
    console.error("[logout]", err);
    return res.status(500).json({ message: "Logout failed." });
  }
}

/* ─────────────────────────────────────────────────────────────────
   LOGOUT ALL DEVICES
───────────────────────────────────────────────────────────────── */
export async function logoutAll(req, res) {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      let decoded;
      try { decoded = jwt.verify(token, config.JWT_SECRET); } catch { /* ignore */ }
      if (decoded?.id) {
        await sessionModel.updateMany({ user: decoded.id, revoked: false }, { revoked: true });
      }
    }
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure:   isProd,
      sameSite: isProd ? "strict" : "lax",
    });
    return res.status(200).json({ message: "Logged out from all devices." });
  } catch (err) {
    console.error("[logoutAll]", err);
    return res.status(500).json({ message: "Logout failed." });
  }
}
