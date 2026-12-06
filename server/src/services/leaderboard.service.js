import { getLeaderboardZSetPage } from "../db/redis.js";
import { queryLeaderboardSnapshots } from "../models/leaderboard.pg.model.js";
import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import {
  getLeaderboardRedisKeys,
  normalizeCollegeKey,
} from "../jobs/leaderboard.job.js";
import {
  computeUserLeaderboardScores,
  LEADERBOARD_FORMULA,
} from "./leaderboardScoring.js";
import { AppError } from "../utils/AppError.js";

function normalizeKey(value = "") {
  return String(value || "").trim().toLowerCase();
}

/**
 * Computes live leaderboard rankings from MongoDB `profiles.platformData`
 * when Postgres/Redis snapshots are unavailable or for `country` scope.
 */
async function computeMongoLeaderboard({
  scope = "global",
  college = "",
  country = "",
  page = 1,
  limit = 20,
  currentUserId = null,
}) {
  const profiles = await profileModel
    .find({ "platformData.accounts.0": { $exists: true } })
    .select("userId basic.fullName basic.country education type platformData privacy")
    .lean();

  if (profiles.length === 0) {
    return { entries: [], total: 0, myRank: null };
  }

  const userIds = profiles.map((p) => p.userId);
  const users = await userModel
    .find({ _id: { $in: userIds }, status: "Active" })
    .select("username avatar college")
    .lean();
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const targetCollege = normalizeCollegeKey(college);
  const targetCountry = normalizeKey(country);

  const scored = [];
  for (const p of profiles) {
    const u = userMap.get(String(p.userId));
    if (!u) continue;

    const userCollege = p.education?.[0]?.inst || (u.college && u.college !== "—" ? u.college : "");
    const userCountry = p.basic?.country || "";

    if (scope === "college" && normalizeCollegeKey(userCollege) !== targetCollege) {
      continue;
    }
    if (scope === "country" && normalizeKey(userCountry) !== targetCountry) {
      continue;
    }

    const pgLikeAccounts = (p.platformData?.accounts || []).map((a) => ({
      verified: Boolean(a.verified),
      easy_solved: Number(a.easySolved || 0),
      medium_solved: Number(a.mediumSolved || 0),
      hard_solved: Number(a.hardSolved || 0),
      total_solved: Number(a.totalSolved || 0),
      rating: a.rating ?? null,
    }));

    const pgLikeDaily = (p.platformData?.dailyActivity || []).map((d) => ({
      activity_date: d.activity_date,
      count: Number(d.count || 0),
    }));

    const scores = computeUserLeaderboardScores({
      accounts: pgLikeAccounts,
      dailyActivity: pgLikeDaily,
    });
    if (!scores) continue;

    const score = scope === "weekly" ? scores.weeklyScore : scores.globalScore;
    scored.push({
      userId: String(u._id),
      username: u.username,
      fullName: p.basic?.fullName || u.username,
      avatar: u.avatar || null,
      college: userCollege || "—",
      country: userCountry || "—",
      isPublic: Boolean(p.privacy?.isPublic ?? false),
      score,
      totalSolved: scores.breakdown.totalSolved,
      hardSolved: scores.breakdown.hard,
      streak: scores.breakdown.streak,
      breakdown: scores.breakdown,
    });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.totalSolved - a.totalSolved ||
      b.hardSolved - a.hardSolved ||
      a.username.localeCompare(b.username)
  );

  let myRank = null;
  const ranked = scored.map((entry, idx) => {
    const row = { ...entry, rank: idx + 1 };
    if (currentUserId && entry.userId === String(currentUserId)) {
      myRank = row;
    }
    return row;
  });

  const start = (page - 1) * limit;
  return {
    entries: ranked.slice(start, start + limit),
    total: ranked.length,
    myRank,
  };
}

export async function getMongoUserGlobalRank(userId) {
  const { myRank } = await computeMongoLeaderboard({
    scope: "global",
    page: 1,
    limit: 1,
    currentUserId: userId,
  });
  return myRank ? { rank: myRank.rank, score: myRank.score } : null;
}

/**
 * Serves paginated leaderboard entries from Redis sorted sets,
 * falling back to Postgres `leaderboard_snapshots` and MongoDB `platformData`.
 */
export async function getLeaderboard({
  scope = "global",
  college = "",
  country = "",
  page = 1,
  limit = 20,
  currentUserId = null,
}) {
  const scopeKey =
    scope === "college"
      ? normalizeCollegeKey(college)
      : scope === "country"
      ? normalizeKey(country)
      : "all";

  if (scope === "college" && !scopeKey) {
    throw new AppError(
      "College query parameter is required when scope is 'college'.",
      400,
      "VALIDATION_ERROR"
    );
  }
  if (scope === "country" && !scopeKey) {
    throw new AppError(
      "Country query parameter is required when scope is 'country'.",
      400,
      "VALIDATION_ERROR"
    );
  }

  let result = null;
  let source = "mongodb";
  let myRank = null;

  if (scope !== "country") {
    const { zsetKey, metaKey } = getLeaderboardRedisKeys(scope, scopeKey);
    result = await getLeaderboardZSetPage(zsetKey, metaKey, { page, limit });
    source = "redis";

    if (!result) {
      const pgResult = await queryLeaderboardSnapshots(scope, scopeKey, { page, limit });
      if ((pgResult.total || 0) > 0) {
        result = pgResult;
        source = "postgres";
      }
    }
  }

  if (!result) {
    const mongoResult = await computeMongoLeaderboard({
      scope,
      college,
      country,
      page,
      limit,
      currentUserId,
    });
    result = { entries: mongoResult.entries, total: mongoResult.total };
    myRank = mongoResult.myRank;
    source = "mongodb";
  } else if (currentUserId) {
    const idx = (result.entries || []).findIndex(
      (e) => String(e.userId) === String(currentUserId)
    );
    if (idx !== -1) {
      myRank = result.entries[idx];
    }
  }

  const total = result.total || 0;
  return {
    scope,
    scopeKey,
    source,
    formula: LEADERBOARD_FORMULA,
    myRank,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    entries: result.entries || [],
  };
}
