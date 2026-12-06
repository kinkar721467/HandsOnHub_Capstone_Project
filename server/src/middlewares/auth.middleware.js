import jwt from "jsonwebtoken";
import config from "../config/config.js";
import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";

export function isAdminEmail(email = "") {
  return config.ADMIN_EMAILS.includes(String(email).trim().toLowerCase());
}

export function resolveUserRole(user) {
  if (!user) return "user";
  if (isAdminEmail(user.email) || user.role === "admin") {
    return "admin";
  }
  return "user";
}

/**
 * Verifies Bearer JWT access token, validates active session, and attaches req.user.
 */
export async function authenticate(req, res, next) {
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

    if (decoded.sessionId) {
      const session = await sessionModel.findOne({
        _id: decoded.sessionId,
        revoked: false,
      });
      if (!session) {
        return res.status(401).json({ message: "Session revoked or expired." });
      }
      req.sessionId = session._id;
    }

    const user = await userModel
      .findById(decoded.id)
      .select("-password -passwordResetToken -passwordResetExpiry");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.status === "Suspended" || user.status === "Blacklisted") {
      return res.status(403).json({
        message:
          user.status === "Blacklisted"
            ? "Your account has been blacklisted. Contact administration."
            : "Your account has been suspended. Contact support.",
      });
    }

    const role = resolveUserRole(user);
    if (role === "admin" && user.role !== "admin") {
      user.role = "admin";
      await user.save();
    }

    req.user = {
      id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      provider: user.provider,
      verified: user.verified,
      role,
      status: user.status || "Active",
      plan: user.plan || "Free",
    };

    return next();
  } catch (err) {
    console.error("[authenticate]", err);
    return res.status(500).json({ message: "Authentication failed." });
  }
}

/**
 * Role-based access control middleware.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied. Insufficient permissions.",
      });
    }
    return next();
  };
}
