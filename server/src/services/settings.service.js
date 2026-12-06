import crypto from "node:crypto";
import UserSettings from "../models/UserSettings.js";
import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import Profile from "../models/profile.model.js";
import { AppError } from "../utils/AppError.js";

function hashString(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function serializeSettings(doc, profile, user, sessions, currentSessionId) {
  return {
    account: {
      username: user?.username || "",
      email: user?.email || "",
      provider: user?.provider || "local",
      verified: Boolean(user?.verified),
      plan: user?.plan || "Free",
    },
    notifications: {
      emailUpdates: doc.notifications?.emailUpdates ?? true,
      courseReminders: doc.notifications?.courseReminders ?? true,
      jobAlerts: doc.notifications?.jobAlerts ?? true,
      leaderboardAlerts: doc.notifications?.leaderboardAlerts ?? false,
    },
    learning: {
      dailyGoalMinutes: doc.learning?.dailyGoalMinutes ?? 30,
      weeklyLessonTarget: doc.learning?.weeklyLessonTarget ?? 5,
      preferredTrack: doc.learning?.preferredTrack || "Electrical Engineering",
      autoPlayVideos: doc.learning?.autoPlayVideos ?? false,
    },
    privacy: {
      publicProfile: Boolean(profile?.privacy?.isPublic),
      showOnLeaderboard: doc.privacy?.showOnLeaderboard ?? true,
      allowRecruiterReachout: doc.privacy?.allowRecruiterReachout ?? true,
    },
    appearance: {
      compactMode: doc.appearance?.compactMode ?? false,
      codeFontSize: doc.appearance?.codeFontSize ?? 14,
    },
    sessions: (sessions || []).map((s) => ({
      id: String(s._id),
      userAgent: s.userAgent || "Web Browser",
      ip: s.ip || "—",
      createdAt: s.createdAt,
      isCurrent: currentSessionId ? String(s._id) === String(currentSessionId) : false,
    })),
  };
}

export async function getMySettings(userId, currentSessionId = null) {
  let [doc, user, profile, sessions] = await Promise.all([
    UserSettings.findOne({ userId }).lean(),
    userModel.findById(userId).select("username email provider verified plan").lean(),
    Profile.findOne({ userId }).select("privacy").lean(),
    sessionModel
      .find({ user: userId, revoked: false })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
  ]);

  if (!doc) {
    doc = (await UserSettings.create({ userId })).toObject();
  }

  return serializeSettings(doc, profile, user, sessions, currentSessionId);
}

export async function updateMySettings(userId, payload, currentSessionId = null) {
  const existing = await UserSettings.findOne({ userId });
  const doc = existing || new UserSettings({ userId });

  if (payload.notifications) {
    doc.notifications = { ...doc.notifications?.toObject?.(), ...payload.notifications };
  }
  if (payload.learning) {
    doc.learning = { ...doc.learning?.toObject?.(), ...payload.learning };
  }
  if (payload.privacy) {
    const { publicProfile, ...restPrivacy } = payload.privacy;
    doc.privacy = { ...doc.privacy?.toObject?.(), ...restPrivacy };
    if (typeof publicProfile === "boolean") {
      await Profile.findOneAndUpdate(
        { userId },
        { $set: { "privacy.isPublic": publicProfile } },
        { upsert: true }
      );
    }
  }
  if (payload.appearance) {
    doc.appearance = { ...doc.appearance?.toObject?.(), ...payload.appearance };
  }

  await doc.save();
  return getMySettings(userId, currentSessionId);
}

export async function changeMyPassword(userId, { currentPassword, newPassword }) {
  const user = await userModel.findById(userId);
  if (!user) throw new AppError("User not found.", 404);

  if (user.provider !== "local") {
    throw new AppError(
      `Password changes are managed by your ${user.provider} sign-in provider.`,
      400
    );
  }

  if (hashString(currentPassword) !== user.password) {
    throw new AppError("Current password is incorrect.", 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError("New password must be different from current password.", 400);
  }

  user.password = hashString(newPassword);
  await user.save();

  return { message: "Password updated successfully." };
}

export async function revokeSession(userId, sessionId) {
  const updated = await sessionModel.findOneAndUpdate(
    { _id: sessionId, user: userId, revoked: false },
    { $set: { revoked: true } },
    { returnDocument: "after" }
  );
  if (!updated) throw new AppError("Session not found.", 404);
  return { revokedId: String(updated._id) };
}

export async function revokeOtherSessions(userId, currentSessionId) {
  const filter = { user: userId, revoked: false };
  if (currentSessionId) {
    filter._id = { $ne: currentSessionId };
  }
  const result = await sessionModel.updateMany(filter, { $set: { revoked: true } });
  return { revokedCount: result.modifiedCount || 0 };
}
