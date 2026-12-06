import { getFirebaseAdminAuth } from "../utils/firebase-admin.js";
import userModel    from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import jwt          from "jsonwebtoken";
import crypto       from "crypto";
import config       from "../config/config.js";
import { resolveUserRole } from "../middlewares/auth.middleware.js";
import { createOAuthUserWithRetry } from "../services/auth.service.js";
import { ensureUserProfile } from "../services/profile.service.js";
import logger from "../utils/logger.js";

const isProd = process.env.NODE_ENV === "production";

function hashString(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

export async function oauthLogin(req, res, next) {
  try {
    const { idToken, provider } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "Firebase ID token is required." });
    }
    if (!["google", "github"].includes(provider)) {
      return res.status(400).json({ message: "Provider must be 'google' or 'github'." });
    }

    // ── Verify Firebase token ──────────────────────────────────────
    let decoded;
    const adminAuth = getFirebaseAdminAuth();

    if (adminAuth) {
      try {
        decoded = await adminAuth.verifyIdToken(idToken);
      } catch (err) {
        logger.warn({ err: err.message }, "Firebase token verification failed");
        return res.status(401).json({ message: "Invalid Firebase token. Please try again." });
      }
    } else {
      // Dev fallback: decode without signature verification
      try {
        const parts = idToken.split(".");
        decoded = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
      } catch {
        return res.status(401).json({ message: "Malformed token." });
      }
    }

    const { email, name, uid, picture } = decoded;

    if (!email) {
      return res.status(400).json({
        message: "Email address not provided by the OAuth provider. Please grant email permission.",
      });
    }

    // ── Find or create user ───────────────────────────────────────
    let user = await userModel.findOne({ email: email.toLowerCase() });

    if (user) {
      // If user exists but used a different provider — link accounts
      if (user.provider === "local") {
        // A local account exists: update provider info so they can also use OAuth
        user = await userModel.findByIdAndUpdate(
          user._id,
          {
            verified:   true,
            avatar:     user.avatar || picture || null,
            // Keep provider as "local" — they registered with email/pass first
            // but we allow OAuth too. Provider stays "local" so they can still login with password.
          },
          { returnDocument: "after" }
        );
      } else {
        // OAuth account — update avatar if changed
        if (!user.verified || (picture && !user.avatar)) {
          user = await userModel.findByIdAndUpdate(
            user._id,
            { verified: true, avatar: user.avatar || picture || null },
            { returnDocument: "after" }
          );
        }
      }
    } else {
      // New user — create account with auto-generated username & 11000 race retry
      user = await createOAuthUserWithRetry(
        {
          email:      email.toLowerCase(),
          password:   crypto.randomBytes(32).toString("hex"), // Random — not usable for local login
          verified:   true,
          avatar:     picture || null,
          provider,
          providerId: uid || null,
        },
        email
      );
    }

    if (user.status === "Suspended" || user.status === "Blacklisted") {
      return res.status(403).json({
        message:
          user.status === "Blacklisted"
            ? "Your account has been blacklisted. Please contact administration."
            : "Your account has been suspended. Please contact support.",
      });
    }

    const role = resolveUserRole(user);
    if (role === "admin" && user.role !== "admin") {
      user = await userModel.findByIdAndUpdate(
        user._id,
        { role: "admin" },
        { returnDocument: "after" }
      );
    }

    // ── Create session & ensure profile ───────────────────────────
    await ensureUserProfile(user._id);
    const refreshToken     = jwt.sign({ id: user._id, role }, config.JWT_SECRET, { expiresIn: "7d" });
    const refreshTokenHash = hashString(refreshToken);

    const session = await sessionModel.create({
      user:      user._id,
      refreshTokenHash,
      ip:        req.ip || "",
      userAgent: req.headers["user-agent"] || "",
    });

    const accessToken = jwt.sign(
      { id: user._id, sessionId: session._id, role },
      config.JWT_SECRET,
      { expiresIn: "15m" }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure:   isProd,
      sameSite: isProd ? "strict" : "lax",
      maxAge:   7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Signed in successfully!",
      user: {
        id:       user._id,
        username: user.username,
        email:    user.email,
        avatar:   user.avatar,
        provider: user.provider,
        verified: user.verified,
        role,
      },
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
}
