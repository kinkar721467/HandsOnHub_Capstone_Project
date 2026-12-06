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
import { computeProfileStrength } from "../src/services/profileStrength.js";
import { migrateProfilesToV2 } from "../scripts/migrate-profiles-v2.js";

let mongod;

async function createAuthedUser(username, email) {
  const user = await userModel.create({
    username,
    email,
    password: "hashedpassword123",
    verified: true,
    provider: "local",
  });
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_${username}`,
  });
  const token = jwt.sign(
    { id: user._id, sessionId: session._id, role: "user" },
    config.JWT_SECRET
  );
  return { user, token };
}

beforeAll(async () => {
  const systemBinary = "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe";
  mongod = await MongoMemoryServer.create(
    fs.existsSync(systemBinary) ? { binary: { systemBinary } } : undefined
  );
  await mongoose.connect(mongod.getUri());
}, 30000);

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

describe("Profile Sections API (mongodb-memory-server)", () => {
  it("returns 401 when no token is provided", async () => {
    const res = await request(app).get("/api/profile/basic");
    expect(res.status).toBe(401);

    const putRes = await request(app)
      .put("/api/profile/bio")
      .send({ bio: "Hello" });
    expect(putRes.status).toBe(401);
  });

  it("rejects userId in body and prevents user A from reading or modifying user B's data", async () => {
    const userA = await createAuthedUser("user_a", "a@example.com");
    const userB = await createAuthedUser("user_b", "b@example.com");

    // User B saves their own bio
    const bSave = await request(app)
      .put("/api/profile/bio")
      .set("Authorization", `Bearer ${userB.token}`)
      .send({ bio: "User B secret bio" });
    expect(bSave.status).toBe(200);

    // User A attempts to pass userB's userId in body
    const aInject = await request(app)
      .put("/api/profile/bio")
      .set("Authorization", `Bearer ${userA.token}`)
      .send({ bio: "Hacked", userId: String(userB.user._id) });
    expect(aInject.status).toBe(400);
    expect(aInject.body.error.code).toBe("VALIDATION_ERROR");

    // User A reading bio only sees empty own bio, never User B's bio
    const aGet = await request(app)
      .get("/api/profile/bio")
      .set("Authorization", `Bearer ${userA.token}`);
    expect(aGet.status).toBe(200);
    expect(aGet.body.data).toEqual({ bio: "" });

    // User B's bio remains intact
    const bGet = await request(app)
      .get("/api/profile/bio")
      .set("Authorization", `Bearer ${userB.token}`);
    expect(bGet.status).toBe(200);
    expect(bGet.body.data).toEqual({ bio: "User B secret bio" });
  });

  it("loads an empty profile with full defaults ([] and '') and never null", async () => {
    const { token } = await createAuthedUser("empty_user", "empty@example.com");

    const res = await request(app)
      .get("/api/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.profile).not.toBeNull();
    expect(res.body.profile.schemaVersion).toBe(2);
    expect(res.body.profile.edu).toEqual([]);
    expect(res.body.profile.certs).toEqual([]);
    expect(res.body.profile.work).toEqual([]);
    expect(res.body.profile.train).toEqual([]);
    expect(res.body.profile.proj).toEqual([]);
    expect(res.body.profile.ach).toEqual([]);
    expect(res.body.profile.bio).toBe("");
    expect(res.body.profile.basic.fullName).toBe("");
    expect(Array.isArray(res.body.missing)).toBe(true);
    expect(res.body.profileStrength.percentage).toBe(0);
  });

  it("persists saved sections across logout and re-login", async () => {
    const crypto = await import("crypto");
    const passwordHash = crypto.createHash("sha256").update("Password123!").digest("hex");

    const user = await userModel.create({
      username: "relogin_user",
      email: "relogin@example.com",
      password: passwordHash,
      verified: true,
      provider: "local",
    });

    const login1 = await request(app)
      .post("/api/auth/login")
      .send({ email: "relogin@example.com", password: "Password123!" });
    expect(login1.status).toBe(200);
    const token1 = login1.body.accessToken;

    const workRes = await request(app)
      .put("/api/profile/work")
      .set("Authorization", `Bearer ${token1}`)
      .send({
        work: [
          {
            company: "Acme Corp",
            title: "Backend Engineer",
            type: "Full-time",
            start: "2024-01",
            now: true,
          },
        ],
      });
    expect(workRes.status).toBe(200);

    // Logout
    await request(app).get("/api/auth/logout");

    // Log back in
    const login2 = await request(app)
      .post("/api/auth/login")
      .send({ email: "relogin@example.com", password: "Password123!" });
    expect(login2.status).toBe(200);
    const token2 = login2.body.accessToken;

    const loaded = await request(app)
      .get("/api/profile")
      .set("Authorization", `Bearer ${token2}`);
    expect(loaded.status).toBe(200);
    expect(loaded.body.profile.work).toHaveLength(1);
    expect(loaded.body.profile.work[0].company).toBe("Acme Corp");
    expect(loaded.body.profile.work[0].title).toBe("Backend Engineer");
    expect(user._id).toBeDefined();
  });

  it("migrates legacy v1 profile documents with --dry-run and idempotency", async () => {
    const uid = new mongoose.Types.ObjectId();
    await profileModel.collection.insertOne({
      userId: uid,
      type: "Student",
      edu: [{ level: "Bachelor’s", inst: "NIT" }, {}],
      proj: [{ title: "Legacy App" }],
      res: { linkedin: "https://linkedin.com/in/legacy", file: "old.pdf" },
      plat: { github: "legacy_gh" },
      privacy_settings: { isPublic: true, showEmail: true },
    });

    // Dry run should not modify document
    const dry = await migrateProfilesToV2({ dryRun: true });
    expect(dry.migratedCount).toBe(1);
    const stillLegacy = await profileModel.collection.findOne({ userId: uid });
    expect(stillLegacy.schemaVersion).toBeUndefined();

    // Real migration
    const run1 = await migrateProfilesToV2({ dryRun: false });
    expect(run1.migratedCount).toBe(1);

    const migrated = await profileModel.collection.findOne({ userId: uid });
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.education).toHaveLength(1);
    expect(migrated.education[0].inst).toBe("NIT");
    expect(migrated.projects).toHaveLength(1);
    expect(migrated.links.linkedin).toBe("https://linkedin.com/in/legacy");
    expect(migrated.platforms.github).toBe("legacy_gh");
    expect(migrated.privacy.isPublic).toBe(true);
    expect(migrated.privacy.showEmail).toBe(true);
    expect(migrated.cv.fileName).toBe("old.pdf");

    // Second run is idempotent
    const run2 = await migrateProfilesToV2({ dryRun: false });
    expect(run2.migratedCount).toBe(0);
    expect(run2.skippedCount).toBe(1);
  });

  it("prevents mass assignment by rejecting unknown fields on PUT /api/profile/basic", async () => {
    const { user, token } = await createAuthedUser("basic_user", "basic@example.com");

    for (const forbiddenField of [
      { role: "admin" },
      { email: "hacked@example.com" },
      { username: "hacked_name" },
      { isPublic: true },
      { avatar: "https://evil.example.com/a.png" },
    ]) {
      const res = await request(app)
        .put("/api/profile/basic")
        .set("Authorization", `Bearer ${token}`)
        .send({
          type: "Student",
          basic: { fullName: "Alice" },
          ...forbiddenField,
        });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    }

    const freshUser = await userModel.findById(user._id).lean();
    expect(freshUser.role).toBe("user");
    expect(freshUser.email).toBe("basic@example.com");
    expect(freshUser.username).toBe("basic_user");
  });

  it("rejects oversized arrays (edu > 10, proj > 20, certs > 30)", async () => {
    const { token } = await createAuthedUser("arr_user", "arr@example.com");

    const eduRes = await request(app)
      .put("/api/profile/education")
      .set("Authorization", `Bearer ${token}`)
      .send({ edu: Array.from({ length: 11 }, () => ({ level: "10th", inst: "School" })) });
    expect(eduRes.status).toBe(400);
    expect(eduRes.body.error.code).toBe("VALIDATION_ERROR");

    const projRes = await request(app)
      .put("/api/profile/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({ proj: Array.from({ length: 21 }, () => ({ title: "App" })) });
    expect(projRes.status).toBe(400);

    const certRes = await request(app)
      .put("/api/profile/certifications")
      .set("Authorization", `Bearer ${token}`)
      .send({ certs: Array.from({ length: 31 }, () => ({ name: "Cert" })) });
    expect(certRes.status).toBe(400);
  });

  it("strips HTML from text fields, rejects javascript: URLs, and validates date ranges", async () => {
    const { token } = await createAuthedUser("sec_user", "sec@example.com");

    // HTML stripped from bio
    const bioRes = await request(app)
      .put("/api/profile/bio")
      .set("Authorization", `Bearer ${token}`)
      .send({ bio: "<script>alert(1)</script>Hello <b>World</b>" });
    expect(bioRes.status).toBe(200);
    expect(bioRes.body.data.bio).toBe("alert(1)Hello World");

    // Bio > 500 chars rejected
    const longBio = await request(app)
      .put("/api/profile/bio")
      .set("Authorization", `Bearer ${token}`)
      .send({ bio: "a".repeat(501) });
    expect(longBio.status).toBe(400);

    // javascript: URL rejected
    const xssLink = await request(app)
      .put("/api/profile/links")
      .set("Authorization", `Bearer ${token}`)
      .send({ res: { linkedin: "javascript:alert(1)" } });
    expect(xssLink.status).toBe(400);

    // start > end rejected
    const badDates = await request(app)
      .put("/api/profile/education")
      .set("Authorization", `Bearer ${token}`)
      .send({ edu: [{ level: "Bachelor’s", inst: "MIT", start: "2025", end: "2022" }] });
    expect(badDates.status).toBe(400);

    // invalid month format rejected
    const badMonth = await request(app)
      .put("/api/profile/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({ proj: [{ title: "Proj", start: "Jan 2024", end: "2024-02" }] });
    expect(badMonth.status).toBe(400);
  });

  it("validates avatar magic bytes, rejects SVG and >100KB, and keeps userModel free of base64", async () => {
    const { user, token } = await createAuthedUser("ava_user", "ava@example.com");

    // Reject SVG
    const svgBase64 = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>").toString("base64");
    const svgRes = await request(app)
      .put("/api/profile/avatar")
      .set("Authorization", `Bearer ${token}`)
      .send({ fileData: `data:image/png;base64,${svgBase64}` });
    expect(svgRes.status).toBe(400);

    // Reject > 100 KB PNG
    const hugePng = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(101 * 1024),
    ]).toString("base64");
    const hugeRes = await request(app)
      .put("/api/profile/avatar")
      .set("Authorization", `Bearer ${token}`)
      .send({ fileData: `data:image/png;base64,${hugePng}` });
    expect(hugeRes.status).toBe(400);
    expect(hugeRes.body.error.code).toBe("AVATAR_TOO_LARGE");

    // Accept valid small PNG
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]).toString("base64");
    const okRes = await request(app)
      .put("/api/profile/avatar")
      .set("Authorization", `Bearer ${token}`)
      .send({ fileData: `data:image/png;base64,${validPng}` });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.avatar).toMatch(/^\/api\/profile\/avatar\//);

    const freshUser = await userModel.findById(user._id).lean();
    expect(freshUser.avatar).toMatch(/^\/api\/profile\/avatar\//);
    expect(freshUser.avatar.startsWith("data:")).toBe(false);
    expect(freshUser.avatarKey).toMatch(/^avatars\//);
  });

  it("saves each section independently with { data, profileStrength } and computes strength consistently", async () => {
    const { user, token } = await createAuthedUser("str_user", "str@example.com");

    const basicRes = await request(app)
      .put("/api/profile/basic")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "Student",
        basic: {
          fullName: "Alice",
          phone: "9999999999",
          country: "India",
          state: "KA",
          city: "BLR",
          looking: "Internship",
        },
      });
    expect(basicRes.status).toBe(200);
    expect(basicRes.body.data.basic.fullName).toBe("Alice");
    expect(basicRes.body.profileStrength.percentage).toBeGreaterThan(0);

    // Updating skills does NOT overwrite basic
    const skillsRes = await request(app)
      .put("/api/profile/skills")
      .set("Authorization", `Bearer ${token}`)
      .send({ skills: { langs: "JS, Python" } });
    expect(skillsRes.status).toBe(200);
    expect(skillsRes.body.profileStrength.percentage).toBeGreaterThan(
      basicRes.body.profileStrength.percentage
    );

    // GET /api/profile/strength matches the exact same percentage and missing list
    const strengthRes = await request(app)
      .get("/api/profile/strength")
      .set("Authorization", `Bearer ${token}`);
    expect(strengthRes.status).toBe(200);
    expect(strengthRes.body.profileStrength).toEqual(skillsRes.body.profileStrength);

    // Direct call to computeProfileStrength(userId) matches
    const direct = await computeProfileStrength(user._id);
    expect(direct).toEqual(strengthRes.body.profileStrength);

    // Deprecated PUT /api/profile sets Deprecation header
    const depRes = await request(app)
      .put("/api/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ bio: "Legacy update" });
    expect(depRes.status).toBe(200);
    expect(depRes.headers.deprecation).toBe("true");
  });
});
