import crypto from "node:crypto";
import fs from "fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import config from "../src/config/config.js";
import userModel from "../src/models/user.model.js";
import sessionModel from "../src/models/session.model.js";
import Profile from "../src/models/profile.model.js";
import UserSettings from "../src/models/UserSettings.js";

let mongod;

function hashString(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

async function createAuthUser(suffix = "1") {
  const user = await userModel.create({
    username: `settings_user_${suffix}`,
    email: `settings_${suffix}@example.com`,
    password: hashString("initialpassword123"),
    verified: true,
    provider: "local",
    role: "user",
    status: "Active",
  });
  const currentSession = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_cur_${suffix}`,
    userAgent: "Chrome Desktop",
  });
  const otherSession = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_oth_${suffix}`,
    userAgent: "Safari Mobile",
  });
  const token = jwt.sign(
    { id: user._id, sessionId: currentSession._id, role: "user" },
    config.JWT_SECRET
  );
  return { user, token, currentSession, otherSession };
}

beforeAll(async () => {
  const systemBinary =
    process.env.MONGOMS_SYSTEM_BINARY ||
    "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe";
  const opts = fs.existsSync(systemBinary) ? { binary: { systemBinary } } : {};
  mongod = await MongoMemoryServer.create(opts);
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    UserSettings.deleteMany({}),
    Profile.deleteMany({}),
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
  ]);
});

describe("Settings API", () => {
  it("loads default settings and updates preferences & public profile visibility", async () => {
    const { user, token } = await createAuthUser("1");

    const getRes = await request(app)
      .get("/api/settings")
      .set("Authorization", `Bearer ${token}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.data.learning.dailyGoalMinutes).toBe(30);
    expect(getRes.body.data.sessions.length).toBe(2);

    const patchRes = await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        learning: { dailyGoalMinutes: 60, weeklyLessonTarget: 10 },
        notifications: { leaderboardAlerts: true },
        privacy: { publicProfile: true, showOnLeaderboard: false },
        appearance: { compactMode: true, codeFontSize: 16 },
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.learning.dailyGoalMinutes).toBe(60);
    expect(patchRes.body.data.notifications.leaderboardAlerts).toBe(true);
    expect(patchRes.body.data.privacy.publicProfile).toBe(true);
    expect(patchRes.body.data.appearance.codeFontSize).toBe(16);

    const profile = await Profile.findOne({ userId: user._id }).lean();
    expect(profile?.privacy?.isPublic).toBe(true);
  });

  it("changes local password and revokes other active sessions", async () => {
    const { user, token } = await createAuthUser("2");

    const badPass = await request(app)
      .post("/api/settings/change-password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "wrongpassword", newPassword: "newpassword456" });
    expect(badPass.status).toBe(400);

    const okPass = await request(app)
      .post("/api/settings/change-password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "initialpassword123", newPassword: "newpassword456" });
    expect(okPass.status).toBe(200);

    const updatedUser = await userModel.findById(user._id).lean();
    expect(updatedUser.password).toBe(hashString("newpassword456"));

    const revokeRes = await request(app)
      .post("/api/settings/sessions/revoke-others")
      .set("Authorization", `Bearer ${token}`);
    expect(revokeRes.status).toBe(200);
    expect(revokeRes.body.data.revokedCount).toBe(1);

    const afterGet = await request(app)
      .get("/api/settings")
      .set("Authorization", `Bearer ${token}`);
    expect(afterGet.body.data.sessions.length).toBe(1);
    expect(afterGet.body.data.sessions[0].isCurrent).toBe(true);
  });
});
