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

async function createUserWithProfile(username, email, overrides = {}) {
  const user = await userModel.create({
    username,
    email,
    password: "supersecretpassword",
    verified: true,
    provider: "local",
    role: "user",
    status: overrides.status || "Active",
    college: "IIT",
  });
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_${username}`,
  });
  const token = jwt.sign(
    { id: user._id, sessionId: session._id, role: "user" },
    config.JWT_SECRET
  );
  const profile = await profileModel.create({
    userId: user._id,
    type: "Student",
    basic: {
      fullName: "Public User",
      phone: "9876543210",
      dob: "2002-05-14",
      country: "India",
      state: "DL",
      city: "New Delhi",
    },
    bio: "Hello world",
    education: [{ level: "Bachelor’s", inst: "IIT" }],
    projects: [{ title: "Portfolio" }],
    skills: { langs: "TS, Go" },
    ...overrides.profile,
  });
  return { user, token, profile };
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

describe("Public Profile & Privacy Settings (Phase 6)", () => {
  it("returns 404 for private-by-default, missing, and suspended profiles", async () => {
    await createUserWithProfile("priv_user", "priv@example.com");

    const privRes = await request(app)
      .get("/public/u/priv_user")
      .set("User-Agent", "Mozilla/5.0");
    expect(privRes.status).toBe(404);

    const missingRes = await request(app)
      .get("/public/u/no_such_user")
      .set("User-Agent", "Mozilla/5.0");
    expect(missingRes.status).toBe(404);

    await createUserWithProfile("susp_user", "susp@example.com", {
      status: "Suspended",
      profile: {
        privacy: { isPublic: true },
      },
    });
    const suspRes = await request(app)
      .get("/public/u/susp_user")
      .set("User-Agent", "Mozilla/5.0");
    expect(suspRes.status).toBe(404);
  });

  it("never leaks email, phone, DOB, sensitive user fields, or disabled sections", async () => {
    const { token } = await createUserWithProfile("pub_user", "secret@example.com");

    // Enable public profile with all sensitive toggles OFF and projects/education OFF
    const putPrivacy = await request(app)
      .put("/api/profile/privacy")
      .set("Authorization", `Bearer ${token}`)
      .send({
        isPublic: true,
        showEmail: false,
        showPhone: false,
        showDob: false,
        showLocation: true,
        sections: { projects: false, education: false },
      });
    expect(putPrivacy.status).toBe(200);
    expect(putPrivacy.body.data.isPublic).toBe(true);

    const res = await request(app)
      .get("/public/u/pub_user")
      .set("User-Agent", "Mozilla/5.0");
    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toContain("public");

    const d = res.body.data;
    expect(d.username).toBe("pub_user");
    expect(d.email).toBeUndefined();
    expect(d.basic.phone).toBeUndefined();
    expect(d.basic.dob).toBeUndefined();
    expect(d.basic.city).toBe("New Delhi");
    expect(d.projects).toBeUndefined();
    expect(d.education).toBeUndefined();
    expect(d.bio).toBe("Hello world");

    // Sensitive internal fields must never appear
    expect(d.password).toBeUndefined();
    expect(d.role).toBeUndefined();
    expect(d.status).toBeUndefined();
    expect(d.plan).toBeUndefined();
    expect(d._id).toBeUndefined();
    expect(d.cvFile).toBeUndefined();
    expect(d.avatarFile).toBeUndefined();

    // Enable email/phone/dob and hide location
    await request(app)
      .put("/api/profile/privacy")
      .set("Authorization", `Bearer ${token}`)
      .send({
        showEmail: true,
        showPhone: true,
        showDob: true,
        showLocation: false,
      });

    const res2 = await request(app)
      .get("/public/u/pub_user")
      .set("User-Agent", "Mozilla/5.0");
    expect(res2.status).toBe(200);
    expect(res2.body.data.email).toBe("secret@example.com");
    expect(res2.body.data.basic.phone).toBe("9876543210");
    expect(res2.body.data.basic.dob).toBe("2002-05-14");
    expect(res2.body.data.basic.city).toBeUndefined();
  });

  it("increments viewCount for real browsers and ignores bots/crawlers", async () => {
    const { token } = await createUserWithProfile("view_user", "view@example.com");
    await request(app)
      .put("/api/profile/privacy")
      .set("Authorization", `Bearer ${token}`)
      .send({ isPublic: true });

    // Bot requests do not increment
    const bot1 = await request(app)
      .get("/public/u/view_user")
      .set("User-Agent", "Googlebot/2.1 (+http://www.google.com/bot.html)");
    expect(bot1.status).toBe(200);
    expect(bot1.body.data.viewCount).toBe(0);

    const bot2 = await request(app)
      .get("/public/u/view_user")
      .set("User-Agent", "curl/8.0.1");
    expect(bot2.status).toBe(200);
    expect(bot2.body.data.viewCount).toBe(0);

    // Real browser increments viewCount
    const human1 = await request(app)
      .get("/public/u/view_user")
      .set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
    expect(human1.status).toBe(200);
    expect(human1.body.data.viewCount).toBe(1);
  });

  it("provides share-link and sitemap excluding private and suspended profiles", async () => {
    const { token } = await createUserWithProfile("pub_map", "pm@example.com", {
      profile: { privacy: { isPublic: true } },
    });
    await createUserWithProfile("priv_map", "pr@example.com");
    await createUserWithProfile("susp_map", "su@example.com", {
      status: "Suspended",
      profile: { privacy: { isPublic: true } },
    });

    const shareRes = await request(app)
      .get("/api/profile/share-link")
      .set("Authorization", `Bearer ${token}`);
    expect(shareRes.status).toBe(200);
    expect(shareRes.body.data).toMatchObject({
      username: "pub_map",
      isPublic: true,
      apiUrl: "/public/u/pub_map",
    });

    const mapRes = await request(app).get("/public/sitemap");
    expect(mapRes.status).toBe(200);
    const usernames = mapRes.body.urls.map((u) => u.username);
    expect(usernames).toEqual(["pub_map"]);
  });
});
