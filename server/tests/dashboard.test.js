import fs from "fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import config from "../src/config/config.js";
import userModel from "../src/models/user.model.js";
import sessionModel from "../src/models/session.model.js";
import profileModel from "../src/models/profile.model.js";
import { setPgPool } from "../src/db/postgres.js";
import { setRedisClient } from "../src/db/redis.js";
import { computeActivityMetrics } from "../src/services/dashboard.service.js";

let mongod;

function createInMemoryRedis() {
  const store = new Map();
  return {
    get: vi.fn(async (k) => store.get(k) ?? null),
    set: vi.fn(async (k, v) => {
      store.set(k, v);
      return "OK";
    }),
    del: vi.fn(async (k) => {
      store.delete(k);
      return 1;
    }),
    store,
  };
}

async function createAuthedUser(username = "dash_user", email = "dash@example.com") {
  const user = await userModel.create({
    username,
    email,
    password: "hashedpassword123",
    verified: true,
    provider: "local",
    college: "MIT",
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
  setPgPool(null);
  setRedisClient(null);
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  setPgPool(null);
  setRedisClient(null);
  await Promise.all([
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
    profileModel.deleteMany({}),
  ]);
});

describe("Activity metrics computation", () => {
  it("computes 365-day heatmap, streak, bestStreak, activeDays, and submissionsThisYear", () => {
    const now = new Date("2026-06-10T12:00:00Z");
    const rows = [
      // Past 3-day streak in May
      { activity_date: "2026-05-01", count: 2 },
      { activity_date: "2026-05-02", count: 3 },
      { activity_date: "2026-05-03", count: 1 },
      // Current 2-day streak ending today
      { activity_date: "2026-06-09", count: 4 },
      { activity_date: "2026-06-10", count: 5 },
    ];

    const res = computeActivityMetrics(rows, now);
    expect(res.heatmap).toHaveLength(365);
    expect(res.heatmap[364]).toEqual({ date: "2026-06-10", count: 5 });
    expect(res.activeDays).toBe(5);
    expect(res.submissionsThisYear).toBe(15);
    expect(res.streak).toBe(2);
    expect(res.bestStreak).toBe(3);
  });
});

describe("GET /api/me/dashboard", () => {
  it("returns 401 when unauthenticated", async () => {
    const res1 = await request(app).get("/api/me/dashboard");
    expect(res1.status).toBe(401);

    const res2 = await request(app).get("/me/dashboard");
    expect(res2.status).toBe(401);
  });

  it("aggregates MongoDB + Postgres data with batched queries (no N+1) and caches in Redis", async () => {
    const { user, token } = await createAuthedUser();

    await profileModel.create({
      userId: user._id,
      type: "Student",
      basic: {
        fullName: "Dash Tester",
        country: "India",
        state: "KA",
        city: "BLR",
        looking: "Internship",
      },
      skills: { langs: "JS, Python", fw: "React" },
      education: [{ level: "Bachelor’s", inst: "MIT", degree: "B.Tech" }],
      projects: [{ title: "HandsOnHub" }],
      achievements: [{ title: "ICPC Regionalist" }],
      certifications: [{ name: "AWS Cloud Practitioner" }],
      links: { linkedin: "https://linkedin.com/in/dash" },
      platforms: { github: "dash_gh" },
    });

    const today = new Date().toISOString().slice(0, 10);
    const mockPool = {
      query: vi.fn(async (sql) => {
        if (sql.includes("FROM platform_accounts")) {
          return {
            rows: [
              {
                id: "acc-1",
                platform: "leetcode",
                handle: "dash_lc",
                verified: true,
                last_synced_at: new Date().toISOString(),
                last_sync_status: "ok",
                total_solved: 150,
                easy_solved: 70,
                medium_solved: 60,
                hard_solved: 20,
                rating: 1800,
                rank: 5000,
              },
              {
                id: "acc-2",
                platform: "codeforces",
                handle: "dash_cf",
                verified: true,
                last_synced_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
                last_sync_status: "failed",
                total_solved: 50,
                easy_solved: 30,
                medium_solved: 15,
                hard_solved: 5,
                rating: 1450,
                rank: null,
              },
            ],
          };
        }
        if (sql.includes("FROM daily_activity")) {
          return {
            rows: [{ activity_date: today, count: 6 }],
          };
        }
        if (sql.includes("FROM topic_stats")) {
          return {
            rows: [
              { topic: "Dynamic Programming", solved_count: 42 },
              { topic: "Graphs", solved_count: 30 },
            ],
          };
        }
        return { rows: [] };
      }),
    };
    const mockRedis = createInMemoryRedis();

    setPgPool(mockPool);
    setRedisClient(mockRedis);

    // 1st request: cache miss -> 3 batched Postgres queries
    const res1 = await request(app)
      .get("/api/me/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res1.status).toBe(200);
    expect(mockPool.query).toHaveBeenCalledTimes(3);
    expect(mockRedis.set).toHaveBeenCalledTimes(1);

    const d = res1.body.data;
    expect(d.header.fullName).toBe("Dash Tester");
    expect(d.header.college).toBe("MIT");
    expect(d.profileStrength.percentage).toBeGreaterThan(0);
    expect(d.totalSolved).toBe(200);
    expect(d.difficultySplit).toEqual({
      easy: 100,
      medium: 75,
      hard: 25,
      total: 200,
    });
    expect(d.perPlatform).toHaveLength(2);
    expect(d.perPlatform[0].stale).toBe(false);
    expect(d.perPlatform[1].stale).toBe(true);
    expect(d.topTopics).toEqual([
      { topic: "Dynamic Programming", solvedCount: 42 },
      { topic: "Graphs", solvedCount: 30 },
    ]);
    expect(d.heatmap).toHaveLength(365);
    expect(d.streak).toBe(1);
    expect(d.bestStreak).toBe(1);
    expect(d.activeDays).toBe(1);
    expect(d.submissionsThisYear).toBe(6);
    expect(d.skills.langs).toBe("JS, Python");
    expect(d.education).toHaveLength(1);
    expect(d.projects).toHaveLength(1);
    expect(d.achievements).toHaveLength(1);
    expect(d.certifications).toHaveLength(1);

    // 2nd request: cache hit -> 0 additional Postgres queries
    const res2 = await request(app)
      .get("/me/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res2.status).toBe(200);
    expect(mockPool.query).toHaveBeenCalledTimes(3);
    expect(res2.body.data.totalSolved).toBe(200);

    // Profile edit invalidates Redis cache
    const editRes = await request(app)
      .put("/api/profile/bio")
      .set("Authorization", `Bearer ${token}`)
      .send({ bio: "Updated bio" });
    expect(editRes.status).toBe(200);
    expect(mockRedis.del).toHaveBeenCalledWith(`dashboard:${String(user._id)}`);

    // 3rd request: recomputes from DB after cache invalidation
    const res3 = await request(app)
      .get("/api/me/dashboard")
      .set("Authorization", `Bearer ${token}`);
    expect(res3.status).toBe(200);
    expect(mockPool.query).toHaveBeenCalledTimes(6);
  });
});
