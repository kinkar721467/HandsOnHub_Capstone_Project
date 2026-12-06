import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import { getBatchPlatformDataForUsers } from "../models/platform.pg.model.js";
import { replaceLeaderboardSnapshots } from "../models/leaderboard.pg.model.js";
import { replaceLeaderboardZSet } from "../db/redis.js";
import { computeUserLeaderboardScores } from "../services/leaderboardScoring.js";

export function normalizeCollegeKey(college = "") {
  const cleaned = String(college || "").trim().toLowerCase();
  if (!cleaned || cleaned === "—" || cleaned === "-") return "";
  return cleaned.replace(/\s+/g, " ");
}

export function getLeaderboardRedisKeys(scope, scopeKey) {
  return {
    zsetKey: `lb:${scope}:${scopeKey}`,
    metaKey: `lb:meta:${scope}:${scopeKey}`,
  };
}

function rankEntries(list) {
  return [...list]
    .sort((a, b) => b.score - a.score || a.username.localeCompare(b.username))
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

/**
 * Scheduled job: computes global, college-wise, and weekly leaderboard snapshots
 * for opted-in, active users with at least one verified platform, persisting to
 * Postgres (`leaderboard_snapshots`) and Redis sorted sets.
 */
export async function computeLeaderboardSnapshots(now = new Date()) {
  const optedInProfiles = await profileModel
    .find({
      $or: [
        { "privacy.leaderboardOptIn": true },
        { "privacy_settings.leaderboardOptIn": true },
      ],
    })
    .select("userId")
    .lean();

  if (optedInProfiles.length === 0) {
    return { eligibleUsers: 0, snapshots: 0 };
  }

  const candidateIds = optedInProfiles.map((p) => p.userId);
  const activeUsers = await userModel
    .find({ _id: { $in: candidateIds }, status: "Active" })
    .select("username college avatar")
    .lean();

  if (activeUsers.length === 0) {
    return { eligibleUsers: 0, snapshots: 0 };
  }

  const { byUser } = await getBatchPlatformDataForUsers(
    activeUsers.map((u) => u._id)
  );

  const globalRaw = [];
  const weeklyRaw = [];
  const collegeBuckets = new Map();

  for (const user of activeUsers) {
    const uid = String(user._id);
    const platformData = byUser.get(uid) || { accounts: [], dailyActivity: [] };
    const scored = computeUserLeaderboardScores(platformData, now);
    if (!scored) continue; // Excluded: no verified platforms

    const base = {
      userId: uid,
      username: user.username,
      college: user.college || "—",
      avatar: user.avatar || null,
      breakdown: scored.breakdown,
    };

    globalRaw.push({ ...base, score: scored.globalScore });
    weeklyRaw.push({ ...base, score: scored.weeklyScore });

    const collegeKey = normalizeCollegeKey(user.college);
    if (collegeKey) {
      if (!collegeBuckets.has(collegeKey)) {
        collegeBuckets.set(collegeKey, []);
      }
      collegeBuckets.get(collegeKey).push({ ...base, score: scored.globalScore });
    }
  }

  const globalRanked = rankEntries(globalRaw);
  const weeklyRanked = rankEntries(weeklyRaw);

  const persistSnapshot = async (scope, scopeKey, entries) => {
    await replaceLeaderboardSnapshots(scope, scopeKey, entries);
    const { zsetKey, metaKey } = getLeaderboardRedisKeys(scope, scopeKey);
    await replaceLeaderboardZSet(zsetKey, metaKey, entries);
  };

  await persistSnapshot("global", "all", globalRanked);
  await persistSnapshot("weekly", "all", weeklyRanked);

  let collegeCount = 0;
  for (const [collegeKey, list] of collegeBuckets.entries()) {
    await persistSnapshot("college", collegeKey, rankEntries(list));
    collegeCount += 1;
  }

  return {
    eligibleUsers: globalRanked.length,
    snapshots: 2 + collegeCount,
  };
}
