import userModel    from "../models/user.model.js";
import sessionModel  from "../models/session.model.js";
import otpModel      from "../models/otp.model.js";
import crypto        from "crypto";
import jwt           from "jsonwebtoken";
import config        from "../config/config.js";
import { sendEmail } from "../services/email.service.js";
import { generateOtp, getOtpHtml, getResetPasswordHtml } from "../utils/utils.js";
import { resolveUserRole } from "../middlewares/auth.middleware.js";
import {
  checkUsernameAvailability,
  createUserWithUniqueUsername,
} from "../services/auth.service.js";
import { ensureUserProfile } from "../services/profile.service.js";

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

async function createSession(user, req) {
  const role = resolveUserRole(user);
  if (role === "admin" && user.role !== "admin") {
    user.role = "admin";
    await user.save();
  }

  const refreshToken     = jwt.sign({ id: user._id, role }, config.JWT_SECRET, { expiresIn: "7d" });
  const refreshTokenHash = hashString(refreshToken);

  const session = await sessionModel.create({
    user:             user._id,
    refreshTokenHash,
    ip:               req.ip       || "",
    userAgent:        req.headers["user-agent"] || "",
  });

  const accessToken = jwt.sign(
    { id: user._id, sessionId: session._id, role },
    config.JWT_SECRET,
    { expiresIn: "15m" }
  );

  return { refreshToken, accessToken, session, role };
}

export async function usernameAvailable(req, res, next) {
  try {
    const { username } = req.validated?.query || req.query;
    const result = await checkUsernameAvailability(username);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   REGISTER  (email + password)
───────────────────────────────────────────────────────────────── */
export async function register(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await userModel.findOne({ email: normalizedEmail });

    if (existing) {
      // If they signed up with OAuth before, guide them
      if (existing.provider !== "local") {
        return res.status(409).json({
          message: `This email is linked to ${existing.provider} login. Please sign in with ${existing.provider}.`,
        });
      }
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = hashString(password);
    const user = await createUserWithUniqueUsername(
      {
        email: normalizedEmail,
        password: hashedPassword,
        provider: "local",
      },
      normalizedEmail
    );

    // Send OTP
    const otp     = generateOtp();
    const otpHash = hashString(otp);
    await otpModel.create({ email: normalizedEmail, user: user._id, otpHash });
    await sendEmail(
      email,
      "HandsOnHub — Verify your email",
      `Your OTP verification code is: ${otp}  (valid for 10 minutes)`,
      getOtpHtml(otp, user.username)
    );

    return res.status(201).json({
      message: "Account created! Check your email for the verification code.",
      user: { username: user.username, email: user.email, verified: false },
    });
  } catch (err) {
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   LOGIN  (email + password)
───────────────────────────────────────────────────────────────── */
export async function login(req, res, next) {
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

    if (user.status === "Suspended" || user.status === "Blacklisted") {
      return res.status(403).json({
        message:
          user.status === "Blacklisted"
            ? "Your account has been blacklisted. Please contact administration."
            : "Your account has been suspended. Please contact support.",
      });
    }

    const hashedPassword = hashString(password);
    if (hashedPassword !== user.password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const { refreshToken, accessToken, role } = await createSession(user, req);
    await ensureUserProfile(user._id);
    setCookies(res, refreshToken);

    return res.status(200).json({
      message: "Logged in successfully!",
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, provider: user.provider, role },
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   VERIFY EMAIL (OTP)
───────────────────────────────────────────────────────────────── */
export async function verifyEmail(req, res, next) {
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
      { returnDocument: "after" }
    );

    await otpModel.deleteMany({ user: otpDoc.user });

    // Auto-login: create session so the user lands on dashboard immediately
    const { refreshToken, accessToken, role } = await createSession(user, req);
    await ensureUserProfile(user._id);
    setCookies(res, refreshToken);

    return res.status(200).json({
      message: "Email verified! Welcome to HandsOnHub 🎉",
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar, provider: user.provider, verified: true, role },
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   FORGOT PASSWORD  — step 1: send reset OTP
───────────────────────────────────────────────────────────────── */
export async function forgotPassword(req, res, next) {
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
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   RESET PASSWORD  — step 2: set new password with token
───────────────────────────────────────────────────────────────── */
export async function resetPassword(req, res, next) {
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
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   RESEND OTP
───────────────────────────────────────────────────────────────── */
export async function resendOtp(req, res, next) {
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
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   GET ME  (protected — requires valid Bearer token)
───────────────────────────────────────────────────────────────── */
export async function getMe(req, res) {
  return res.status(200).json({ user: req.user });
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

    const user = await userModel.findById(decoded.id);
    if (!user || user.status === "Suspended" || user.status === "Blacklisted") {
      return res.status(401).json({ message: "Account unavailable. Please sign in again." });
    }
    const role = resolveUserRole(user);

    // Rotate refresh token (token rotation for security)
    const newRefreshToken     = jwt.sign({ id: decoded.id, role }, config.JWT_SECRET, { expiresIn: "7d" });
    const newRefreshTokenHash = hashString(newRefreshToken);
    const accessToken         = jwt.sign(
      { id: decoded.id, sessionId: session._id, role },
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
export async function logout(req, res, next) {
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
    return next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────
   LOGOUT ALL DEVICES
───────────────────────────────────────────────────────────────── */
export async function logoutAll(req, res, next) {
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
    return next(err);
  }
}
