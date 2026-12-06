import fs from "fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";
import userModel from "../src/models/user.model.js";
import profileModel from "../src/models/profile.model.js";
import { setPgPool } from "../src/db/postgres.js";
import { setRedisClient } from "../src/db/redis.js";
import { computeUserLeaderboardScores } from "../src/services/leaderboardScoring.js";
import { computeLeaderboardSnapshots } from "../src/jobs/leaderboard.job.js";

let mongod;

function createMockZSetRedis() {
  const zsets = new Map();
  const hashes = new Map();

  return {
    del: vi.fn(async (...keys) => {
      for (const k of keys) {
        zsets.delete(k);
        hashes.delete(k);
      }
      return keys.length;
    }),
    zadd: vi.fn(async (key, ...args) => {
      if (!zsets.has(key)) zsets.set(key, new Map());
      const map = zsets.get(key);
      for (let i = 0; i < args.length; i += 2) {
        map.set(String(args[i + 1]), Number(args[i]));
      }
      return map.size;
    }),
    hset: vi.fn(async (key, obj) => {
      if (!hashes.has(key)) hashes.set(key, new Map());
      const map = hashes.get(key);
      for (const [f, v] of Object.entries(obj)) {
        map.set(f, v);
      }
      return Object.keys(obj).length;
    }),
    zcard: vi.fn(async (key) => zsets.get(key)?.size || 0),
    zrevrange: vi.fn(async (key, start, stop) => {
      const map = zsets.get(key);
      if (!map) return [];
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
      const slice = sorted.slice(start, stop + 1);
      const out = [];
      for (const [member, score] of slice) {
        out.push(member, String(score));
      }
      return out;
    }),
    hmget: vi.fn(async (key, ...fields) => {
      const map = hashes.get(key);
      return fields.map((f) => map?.get(f) ?? null);
    }),
  };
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
  await Promise.all([userModel.deleteMany({}), profileModel.deleteMany({})]);
});

describe("Leaderboard scoring formula & anti-gaming rules", () => {
  it("returns null when user has no verified platforms", () => {
    const res = computeUserLeaderboardScores({
      accounts: [{ platform: "github", verified: false, total_solved: 100 }],
      dailyActivity: [],
    });
    expect(res).toBeNull();
  });

  it("ignores unverified platforms and caps daily submission spikes at 50", () => {
    const now = new Date("2026-06-10T12:00:00Z");
    const res = computeUserLeaderboardScores(
      {
        accounts: [
          {
            platform: "leetcode",
            verified: true,
            easy_solved: 10,
            medium_solved: 5,
            hard_solved: 2,
            total_solved: 17,
            rating: 1600,
          },
          {
            platform: "codeforces",
            verified: false, // must be ignored
            easy_solved: 500,
            total_solved: 500,
            rating: 3000,
          },
        ],
        dailyActivity: [
          { activity_date: "2026-06-09", count: 999 }, // capped to 50
          { activity_date: "2026-06-10", count: 10 },
        ],
      },
      now
    );

    // difficulty: 10*1 + 5*3 + 2*7 = 39
    // ratingBonus: (1600 - 1200) * 0.25 = 100
    // streak: 2 days -> 2*2 = 4
    // weeklySubmissions: 50 (capped) + 10 = 60 -> 60*5 + 4 = 304
    expect(res.breakdown.difficultyScore).toBe(39);
    expect(res.breakdown.ratingBonus).toBe(100);
    expect(res.breakdown.streakBonus).toBe(4);
    expect(res.breakdown.weeklySubmissions).toBe(60);
    expect(res.globalScore).toBe(143);
    expect(res.weeklyScore).toBe(304);
  });
});

describe("Leaderboard snapshots & GET /api/leaderboard", () => {
  it("computes global, college, and weekly snapshots only for opted-in verified users and serves paginated Redis results", async () => {
    const alice = await userModel.create({
      username: "alice_lb",
      email: "alice_lb@example.com",
      password: "h",
      status: "Active",
      college: "MIT",
    });
    const bob = await userModel.create({
      username: "bob_lb",
      email: "bob_lb@example.com",
      password: "h",
      status: "Active",
      college: "MIT",
    });
    const charlieOptOut = await userModel.create({
      username: "charlie_lb",
      email: "charlie_lb@example.com",
      password: "h",
      status: "Active",
      college: "MIT",
    });
    const daveNoVerified = await userModel.create({
      username: "dave_lb",
      email: "dave_lb@example.com",
      password: "h",
      status: "Active",
      college: "Stanford",
    });

    await profileModel.create([
      { userId: alice._id, privacy: { leaderboardOptIn: true } },
      { userId: bob._id, privacy: { leaderboardOptIn: true } },
      { userId: charlieOptOut._id, privacy: { leaderboardOptIn: false } },
      { userId: daveNoVerified._id, privacy: { leaderboardOptIn: true } },
    ]);

    const today = new Date().toISOString().slice(0, 10);
    const snapshotRows = [];

    const mockPool = {
      query: vi.fn(async (sql, params) => {
        if (sql.includes("FROM platform_accounts")) {
          return {
            rows: [
              {
                user_id: String(alice._id),
                platform: "leetcode",
                verified: true,
                easy_solved: 20,
                medium_solved: 10,
                hard_solved: 5,
                total_solved: 35,
                rating: 1600,
              },
              {
                user_id: String(bob._id),
                platform: "leetcode",
                verified: true,
                easy_solved: 5,
                medium_solved: 2,
                hard_solved: 0,
                total_solved: 7,
                rating: 1200,
              },
            ],
          };
        }
        if (sql.includes("FROM daily_activity")) {
          return {
            rows: [
              { user_id: String(alice._id), activity_date: today, count: 3 },
              { user_id: String(bob._id), activity_date: today, count: 8 },
            ],
          };
        }
        if (sql.startsWith("DELETE FROM leaderboard_snapshots")) {
          return { rows: [] };
        }
        if (sql.startsWith("INSERT INTO leaderboard_snapshots")) {
          snapshotRows.push({ sql, params });
          return { rows: [] };
        }
        if (sql.includes("SELECT COUNT(*)::int AS total")) {
          return { rows: [{ total: 2 }] };
        }
        if (sql.includes("FROM leaderboard_snapshots")) {
          return {
            rows: [
              {
                user_id: String(alice._id),
                username: "alice_lb",
                college: "MIT",
                avatar: null,
                score: 187,
                rank: 1,
                breakdown: {},
              },
            ],
          };
        }
        return { rows: [] };
      }),
    };

    const mockRedis = createMockZSetRedis();
    setPgPool(mockPool);
    setRedisClient(mockRedis);

    const jobResult = await computeLeaderboardSnapshots();
    expect(jobResult.eligibleUsers).toBe(2); // alice & bob only (charlie opted out, dave unverified)
    expect(jobResult.snapshots).toBe(3); // global, weekly, college:mit
    expect(snapshotRows).toHaveLength(3);

    // Paginated global leaderboard served from Redis
    const page1 = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "global", page: 1, limit: 1 });
    expect(page1.status).toBe(200);
    expect(page1.body.source).toBe("redis");
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 1,
      total: 2,
      totalPages: 2,
    });
    expect(page1.body.entries).toHaveLength(1);
    expect(page1.body.entries[0].username).toBe("alice_lb");
    expect(page1.body.entries[0].rank).toBe(1);

    const page2 = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "global", page: 2, limit: 1 });
    expect(page2.status).toBe(200);
    expect(page2.body.entries[0].username).toBe("bob_lb");
    expect(page2.body.entries[0].rank).toBe(2);

    // Weekly leaderboard: bob had 8 submissions today vs alice's 3
    const weekly = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "weekly", page: 1, limit: 10 });
    expect(weekly.status).toBe(200);
    expect(weekly.body.entries[0].username).toBe("bob_lb");

    // College leaderboard requires college parameter
    const badCollege = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "college" });
    expect(badCollege.status).toBe(400);

    const mit = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "college", college: "MIT" });
    expect(mit.status).toBe(200);
    expect(mit.body.entries).toHaveLength(2);

    // Fallback to Postgres when Redis is cold
    setRedisClient(null);
    const pgFallback = await request(app)
      .get("/api/leaderboard")
      .query({ scope: "global", page: 1, limit: 1 });
    expect(pgFallback.status).toBe(200);
    expect(pgFallback.body.source).toBe("postgres");
    expect(pgFallback.body.entries[0].username).toBe("alice_lb");
  });
});
