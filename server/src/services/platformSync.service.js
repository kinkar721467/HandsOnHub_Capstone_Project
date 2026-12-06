import crypto from "node:crypto";
import profileModel from "../models/profile.model.js";
import { getPgPool, queryPg } from "../db/postgres.js";
import { AppError } from "../utils/AppError.js";
import { invalidateDashboardCache } from "./dashboard.service.js";
import {
  fetchPlatformProfileData,
  SUPPORTED_SYNC_PLATFORMS,
} from "./platforms/platformFetchers.js";

/**
 * Merges synced platform account + topics + daily activity into MongoDB `profile.platformData`
 * and optionally mirrors to Postgres when `DATABASE_URL` is configured.
 */
async function persistSyncedPlatform(userId, fetched) {
  const uid = String(userId);
  const nowIso = new Date().toISOString();

  // 1. Persist in MongoDB (always available)
  const doc = await profileModel
    .findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId, schemaVersion: 2 } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
    .lean();

  const prevData = doc?.platformData || {};
  const prevAccounts = Array.isArray(prevData.accounts) ? prevData.accounts : [];
  const nextAccount = {
    platform: fetched.platform,
    handle: fetched.handle,
    verified: true,
    lastSyncedAt: nowIso,
    lastSyncStatus: "ok",
    totalSolved: Number(fetched.totalSolved || 0),
    easySolved: Number(fetched.easySolved || 0),
    mediumSolved: Number(fetched.mediumSolved || 0),
    hardSolved: Number(fetched.hardSolved || 0),
    rating: fetched.rating ?? null,
    rank: fetched.rank ?? null,
    topics: fetched.topics || [],
    dailyActivity: fetched.dailyActivity || [],
  };

  const accounts = [
    ...prevAccounts.filter((a) => a.platform !== fetched.platform),
    nextAccount,
  ];

  // Rebuild combined topicStats and dailyActivity across all saved accounts
  const topicMap = new Map();
  const dailyMap = new Map();
  for (const acc of accounts) {
    for (const t of acc.topics || []) {
      if (t?.topic && t.solvedCount > 0) {
        topicMap.set(t.topic, (topicMap.get(t.topic) || 0) + Number(t.solvedCount));
      }
    }
    for (const d of acc.dailyActivity || []) {
      if (d?.date && d.count > 0) {
        dailyMap.set(d.date, (dailyMap.get(d.date) || 0) + Number(d.count));
      }
    }
  }

  const topicStats = [...topicMap.entries()]
    .map(([topic, solvedCount]) => ({ topic, solvedCount }))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, 20);

  const dailyActivity = [...dailyMap.entries()]
    .map(([activity_date, count]) => ({ activity_date, count }))
    .sort((a, b) => a.activity_date.localeCompare(b.activity_date));

  await profileModel.updateOne(
    { userId },
    {
      $set: {
        [`platforms.${fetched.platform}`]: fetched.handle,
        platformData: { accounts, topicStats, dailyActivity },
      },
    }
  );

  // 2. Mirror to Postgres if DATABASE_URL is configured
  if (getPgPool()) {
    try {
      const accRes = await queryPg(
        `INSERT INTO platform_accounts (user_id, platform, handle, verified, last_synced_at, last_sync_status)
         VALUES ($1, $2, $3, TRUE, NOW(), 'ok')
         ON CONFLICT (user_id, platform)
         DO UPDATE SET handle = EXCLUDED.handle, verified = TRUE, last_synced_at = NOW(), last_sync_status = 'ok'
         RETURNING id`,
        [uid, fetched.platform, fetched.handle]
      );

      const accountId = accRes.rows?.[0]?.id;
      if (accountId) {
        await queryPg(
          `INSERT INTO platform_stats (account_id, total_solved, easy_solved, medium_solved, hard_solved, rating, rank)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (account_id)
           DO UPDATE SET
             total_solved = EXCLUDED.total_solved,
             easy_solved = EXCLUDED.easy_solved,
             medium_solved = EXCLUDED.medium_solved,
             hard_solved = EXCLUDED.hard_solved,
             rating = EXCLUDED.rating,
             rank = EXCLUDED.rank`,
          [
            accountId,
            nextAccount.totalSolved,
            nextAccount.easySolved,
            nextAccount.mediumSolved,
            nextAccount.hardSolved,
            nextAccount.rating,
            nextAccount.rank,
          ]
        );

        await queryPg(`DELETE FROM topic_stats WHERE account_id = $1`, [accountId]);
        for (const t of nextAccount.topics) {
          await queryPg(
            `INSERT INTO topic_stats (account_id, topic, solved_count) VALUES ($1, $2, $3)`,
            [accountId, t.topic, t.solvedCount]
          );
        }

        await queryPg(`DELETE FROM daily_activity WHERE account_id = $1`, [accountId]);
        for (const d of nextAccount.dailyActivity) {
          await queryPg(
            `INSERT INTO daily_activity (account_id, activity_date, count) VALUES ($1, $2::date, $3)`,
            [accountId, d.date, d.count]
          );
        }
      }
    } catch {
      // Postgres sync is best-effort if tables aren't migrated locally; MongoDB remains authoritative
    }
  }

  return nextAccount;
}

const CHALLENGE_TTL_MS = 15 * 60 * 1000;

const BIO_INSTRUCTIONS = {
  github: "Paste this code in your GitHub Bio (Settings → Profile → Bio).",
  leetcode: "Paste this code in your LeetCode Summary / ReadMe (leetcode.com/settings/profile/ReadMe).",
  codeforces: "Paste this code in your CodeForces First Name or Organization (Settings → Social).",
  gfg: "Paste this code in your GeeksForGeeks About / Bio or Name (Edit Profile).",
  atcoder: "Paste this code in your AtCoder Affiliation / Bio (Settings).",
  hackerrank: "Paste this code in your HackerRank Website/Link, Headline, or Name (Profile → Edit).",
};

/**
 * Generates a short one-time ownership code (e.g. HOH-4821) for a platform handle.
 */
export async function createPlatformChallenge(userId, platform, rawHandle) {
  const key = String(platform || "").trim().toLowerCase();
  const handle = String(rawHandle || "").trim();

  if (!SUPPORTED_SYNC_PLATFORMS.has(key)) {
    throw new AppError(`Unsupported platform: ${platform}`, 400, "UNSUPPORTED_PLATFORM");
  }
  if (!handle) {
    throw new AppError("Platform username is required.", 400, "INVALID_HANDLE");
  }

  const code = `HOH-${crypto.randomInt(1000, 9999)}`;
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;

  await profileModel.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: { userId, schemaVersion: 2 },
      $set: {
        [`platformChallenges.${key}`]: { handle, code, expiresAt },
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  return {
    platform: key,
    handle,
    code,
    expiresAt,
    instruction: BIO_INSTRUCTIONS[key] || "Paste this code into your profile bio.",
  };
}

/**
 * Verifies ownership via the active bio challenge code, saves handle & stats to DB,
 * and invalidates dashboard cache.
 */
export async function verifyAndSyncPlatform(userId, platform, handle) {
  const key = String(platform || "").trim().toLowerCase();
  const cleanHandle = String(handle || "").trim();
  if (!SUPPORTED_SYNC_PLATFORMS.has(key)) {
    throw new AppError(`Unsupported platform: ${platform}`, 400, "UNSUPPORTED_PLATFORM");
  }
  if (!cleanHandle) {
    throw new AppError("Platform username is required.", 400, "INVALID_HANDLE");
  }

  const doc = await profileModel.findOne({ userId }).lean();
  const challenge = doc?.platformChallenges?.[key];

  if (
    !challenge ||
    !challenge.code ||
    String(challenge.handle || "").toLowerCase() !== cleanHandle.toLowerCase()
  ) {
    throw new AppError(
      "Click 'Get Code' first and paste the verification code in your profile bio.",
      400,
      "CHALLENGE_REQUIRED"
    );
  }

  if (Date.now() > Number(challenge.expiresAt || 0)) {
    throw new AppError(
      "Verification code expired. Click 'Get Code' to generate a new one.",
      400,
      "CHALLENGE_EXPIRED"
    );
  }

  const fetched = await fetchPlatformProfileData(key, cleanHandle);
  const bioLower = String(fetched.bioText || "").toLowerCase();
  if (!bioLower.includes(String(challenge.code).toLowerCase())) {
    throw new AppError(
      `Code "${challenge.code}" not found in your ${key} profile bio/name yet. Save your bio and try again.`,
      400,
      "VERIFICATION_CODE_NOT_FOUND"
    );
  }

  const account = await persistSyncedPlatform(userId, fetched);
  await profileModel.updateOne(
    { userId },
    { $unset: { [`platformChallenges.${key}`]: 1 } }
  );
  await invalidateDashboardCache(userId);
  return account;
}

/**
 * Removes a platform handle and its synced stats from MongoDB & Postgres.
 */
export async function removeSyncedPlatform(userId, platform) {
  const key = String(platform || "").trim().toLowerCase();
  if (!SUPPORTED_SYNC_PLATFORMS.has(key)) {
    throw new AppError(`Unsupported platform: ${platform}`, 400, "UNSUPPORTED_PLATFORM");
  }

  const doc = await profileModel.findOne({ userId }).lean();
  const prevAccounts = Array.isArray(doc?.platformData?.accounts)
    ? doc.platformData.accounts
    : [];
  const accounts = prevAccounts.filter((a) => a.platform !== key);

  const topicMap = new Map();
  const dailyMap = new Map();
  for (const acc of accounts) {
    for (const t of acc.topics || []) {
      if (t?.topic && t.solvedCount > 0) {
        topicMap.set(t.topic, (topicMap.get(t.topic) || 0) + Number(t.solvedCount));
      }
    }
    for (const d of acc.dailyActivity || []) {
      if (d?.date && d.count > 0) {
        dailyMap.set(d.date, (dailyMap.get(d.date) || 0) + Number(d.count));
      }
    }
  }

  await profileModel.updateOne(
    { userId },
    {
      $set: {
        [`platforms.${key}`]: "",
        platformData: {
          accounts,
          topicStats: [...topicMap.entries()]
            .map(([topic, solvedCount]) => ({ topic, solvedCount }))
            .sort((a, b) => b.solvedCount - a.solvedCount)
            .slice(0, 20),
          dailyActivity: [...dailyMap.entries()]
            .map(([activity_date, count]) => ({ activity_date, count }))
            .sort((a, b) => a.activity_date.localeCompare(b.activity_date)),
        },
      },
    }
  );

  if (getPgPool()) {
    await queryPg(
      `DELETE FROM platform_accounts WHERE user_id = $1 AND platform = $2`,
      [String(userId), key]
    ).catch(() => {});
  }

  await invalidateDashboardCache(userId);
}

/**
 * Re-syncs all connected platforms for the user and updates DB + cache.
 */
export async function syncAllUserPlatforms(userId) {
  const doc = await profileModel.findOne({ userId }).lean();
  const plats = doc?.platforms || {};

  const targets = Object.entries(plats).filter(
    ([k, v]) => SUPPORTED_SYNC_PLATFORMS.has(k) && String(v || "").trim()
  );

  const settled = await Promise.allSettled(
    targets.map(async ([platform, handle]) => {
      const fetched = await fetchPlatformProfileData(platform, handle);
      return persistSyncedPlatform(userId, fetched);
    })
  );

  const synced = [];
  const failed = [];
  settled.forEach((res, idx) => {
    const [platform] = targets[idx];
    if (res.status === "fulfilled") {
      synced.push(platform);
    } else {
      failed.push({ platform, reason: res.reason?.message || "Sync failed" });
    }
  });

  await invalidateDashboardCache(userId);
  return { synced, failed };
}
