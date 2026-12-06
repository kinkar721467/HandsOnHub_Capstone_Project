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
import profileModel from "../src/models/profile.model.js";

let mongod;

async function createUser(role = "user", suffix = "1", overrides = {}) {
  const user = await userModel.create({
    username: `adm_u_${role}_${suffix}`,
    email: `adm_u_${role}_${suffix}@example.com`,
    password: "supersecretpassword",
    verified: true,
    provider: "local",
    role,
    status: overrides.status || "Active",
    college: overrides.college || "IIT Delhi",
  });
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_${role}_${suffix}`,
  });
  const token = jwt.sign(
    { id: user._id, sessionId: session._id, role },
    config.JWT_SECRET
  );
  return { user, token };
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
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
    profileModel.deleteMany({}),
  ]);
});

describe("Admin Students & Moderation API", () => {
  it("aggregates student profiles, leaderboard scores, location filters, and pace", async () => {
    const { token: adminToken } = await createUser("admin", "a1");
    const { user: topper } = await createUser("user", "s1", { college: "IIT Delhi" });
    const { user: lagging } = await createUser("user", "s2", { college: "NIT Trichy" });

    const todayStr = new Date().toISOString().slice(0, 10);

    await profileModel.create({
      userId: topper._id,
      basic: { fullName: "Aarav Topper", country: "India", state: "Delhi", city: "New Delhi" },
      education: [{ inst: "IIT Delhi", degree: "B.Tech", end: "2026" }],
      platformData: {
        accounts: [
          {
            platform: "leetcode",
            handle: "aarav",
            verified: true,
            easySolved: 50,
            mediumSolved: 50,
            hardSolved: 20,
            totalSolved: 120,
          },
        ],
        dailyActivity: [{ date: todayStr, count: 5 }],
      },
      privacy: { isPublic: false },
    });

    await profileModel.create({
      userId: lagging._id,
      basic: { fullName: "Rohan Lagging", country: "India", state: "Tamil Nadu", city: "Trichy" },
      education: [{ inst: "NIT Trichy", degree: "B.Tech", end: "2026" }],
      privacy: { isPublic: false },
    });

    const listRes = await request(app)
      .get("/api/admin/users?country=India&state=Delhi")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.users).toHaveLength(1);
    expect(listRes.body.users[0].name).toBe("Aarav Topper");
    expect(listRes.body.users[0].pace).toBe("top_performer");
    expect(listRes.body.users[0].globalRank).toBe(1);
    expect(listRes.body.summary.needsAttention).toBeGreaterThanOrEqual(1);

    // Detail endpoint returns full MongoDB documents
    const detailRes = await request(app)
      .get(`/api/admin/users/${topper._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.documents.profile.basic.fullName).toBe("Aarav Topper");

    // Admin can view private profile via /api/public/u/:username
    const privPubRes = await request(app)
      .get(`/api/public/u/${topper.username}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(privPubRes.status).toBe(200);
  });

  it("blacklists a student, revokes their sessions, and blocks API access", async () => {
    const { token: adminToken } = await createUser("admin", "a2");
    const { user: student, token: studentToken } = await createUser("user", "s3");

    const patchRes = await request(app)
      .patch(`/api/admin/users/${student._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Blacklisted", moderationReason: "Plagiarism policy" });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.user.status).toBe("Blacklisted");
    expect(patchRes.body.user.moderationReason).toBe("Plagiarism policy");

    const blockedRes = await request(app)
      .get("/api/me/dashboard")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(blockedRes.status).toBe(401);

    const loginRes = await request(app).post("/api/auth/login").send({
      email: student.email,
      password: "supersecretpassword",
    });
    expect(loginRes.status).toBe(403);
  });
});
