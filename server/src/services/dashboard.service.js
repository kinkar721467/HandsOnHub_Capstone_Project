import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import { getUserPlatformDashboardData } from "../models/platform.pg.model.js";
import { computeProfileStrength } from "./profileStrength.js";
import { getMongoUserGlobalRank } from "./leaderboard.service.js";
import { delCacheKey, getCacheJson, setCacheJson } from "../db/redis.js";
import { AppError } from "../utils/AppError.js";

const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

export function getDashboardCacheKey(userId) {
  return `dashboard:${String(userId)}`;
}

export async function invalidateDashboardCache(userId) {
  if (!userId) return false;
  return delCacheKey(getDashboardCacheKey(userId));
}

function nonEmptyList(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      Object.values(item).some((v) => v !== "" && v !== false && v != null)
  );
}

function toUtcDateStr(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Builds a 365-day activity heatmap and computes activeDays, submissionsThisYear,
 * current streak, and best streak from Postgres daily_activity rows.
 */
export function computeActivityMetrics(dailyRows = [], now = new Date(), { year = "", month = "" } = {}) {
  const countByDate = new Map();
  const yearsSet = new Set([String(now.getUTCFullYear())]);

  for (const row of dailyRows) {
    const key = String(row.activity_date).slice(0, 10);
    const count = Number(row.count || 0);
    if (key) {
      yearsSet.add(key.slice(0, 4));
      if (count > 0) {
        countByDate.set(key, (countByDate.get(key) || 0) + count);
      }
    }
  }

  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const currentYearPrefix = `${now.getUTCFullYear()}-`;

  const heatmap = [];
  let activeDays = 0;
  let submissionsThisYear = 0;
  let bestStreak = 0;
  let running = 0;

  if (year && /^\d{4}$/.test(String(year))) {
    const y = Number(year);
    const startMonth = month && /^(0?[1-9]|1[0-2])$/.test(String(month)) ? Number(month) - 1 : 0;
    const endMonth = month && /^(0?[1-9]|1[0-2])$/.test(String(month)) ? Number(month) - 1 : 11;
    const startDate = new Date(Date.UTC(y, startMonth, 1));
    const endDate = new Date(Date.UTC(y, endMonth + 1, 0));

    for (let t = startDate.getTime(); t <= endDate.getTime(); t += 86_400_000) {
      const dateStr = toUtcDateStr(new Date(t));
      const count = countByDate.get(dateStr) || 0;
      heatmap.push({ date: dateStr, count });
      submissionsThisYear += count;
      if (count > 0) {
        activeDays += 1;
        running += 1;
        if (running > bestStreak) bestStreak = running;
      } else {
        running = 0;
      }
    }
  } else {
    for (let offset = 364; offset >= 0; offset -= 1) {
      const d = new Date(todayUtc.getTime() - offset * 86_400_000);
      const dateStr = toUtcDateStr(d);
      const count = countByDate.get(dateStr) || 0;

      heatmap.push({ date: dateStr, count });

      if (dateStr.startsWith(currentYearPrefix)) {
        submissionsThisYear += count;
      }

      if (count > 0) {
        activeDays += 1;
        running += 1;
        if (running > bestStreak) bestStreak = running;
      } else {
        running = 0;
      }
    }
  }

  // Current streak: consecutive active days ending today (or yesterday if today has 0 so far)
  let streak = 0;
  const todayStr = toUtcDateStr(todayUtc);
  let cursorOffset = (countByDate.get(todayStr) || 0) > 0 ? 0 : 1;
  while (cursorOffset < 365) {
    const d = new Date(todayUtc.getTime() - cursorOffset * 86_400_000);
    const count = countByDate.get(toUtcDateStr(d)) || 0;
    if (count > 0) {
      streak += 1;
      cursorOffset += 1;
    } else {
      break;
    }
  }

  return {
    heatmap,
    activeDays,
    submissionsThisYear,
    streak,
    bestStreak,
    availableYears: [...yearsSet].sort((a, b) => b.localeCompare(a)),
  };
}

/**
 * Aggregates the authenticated user's complete dashboard payload from MongoDB + Postgres,
 * using Redis caching and batched queries (no N+1).
 */
export async function getDashboardData(userId, { year = "", month = "" } = {}) {
  const isDefaultView = !year && !month;
  const cacheKey = getDashboardCacheKey(userId);
  if (isDefaultView) {
    const cached = await getCacheJson(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const [user, profile, pgPlatformData] = await Promise.all([
    userModel
      .findById(userId)
      .select("username avatar college role status plan verified createdAt")
      .lean(),
    profileModel.findOne({ userId }).lean(),
    getUserPlatformDashboardData(userId),
  ]);

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  const mongoPlatformData = profile?.platformData || {};
  const accountsSource =
    pgPlatformData.accounts?.length > 0
      ? pgPlatformData.accounts
      : mongoPlatformData.accounts || [];
  const topicsSource =
    pgPlatformData.topicStats?.length > 0
      ? pgPlatformData.topicStats
      : mongoPlatformData.topicStats || [];
  const dailySource =
    pgPlatformData.dailyActivity?.length > 0
      ? pgPlatformData.dailyActivity
      : mongoPlatformData.dailyActivity || [];

  const profileStrength = await computeProfileStrength(profile);

  const nowMs = Date.now();
  let totalSolved = 0;
  let easy = 0;
  let medium = 0;
  let hard = 0;

  const perPlatform = accountsSource.map((acc) => {
    const t = Number(acc.totalSolved ?? acc.total_solved ?? 0);
    const e = Number(acc.easySolved ?? acc.easy_solved ?? 0);
    const m = Number(acc.mediumSolved ?? acc.medium_solved ?? 0);
    const h = Number(acc.hardSolved ?? acc.hard_solved ?? 0);
    totalSolved += t;
    easy += e;
    medium += m;
    hard += h;

    const syncedAtVal = acc.lastSyncedAt || acc.last_synced_at || null;
    const syncedAtMs = syncedAtVal ? new Date(syncedAtVal).getTime() : 0;
    const syncStatus = acc.lastSyncStatus || acc.last_sync_status || "pending";
    const stale =
      syncStatus === "failed" ||
      !syncedAtMs ||
      nowMs - syncedAtMs > STALE_AFTER_MS;

    return {
      platform: acc.platform,
      handle: acc.handle,
      verified: Boolean(acc.verified),
      stale,
      lastSyncedAt: syncedAtVal,
      lastSyncStatus: syncStatus,
      totalSolved: t,
      easySolved: e,
      mediumSolved: m,
      hardSolved: h,
      rating: acc.rating ?? null,
      rank: acc.rank ?? null,
    };
  });

  const topTopics = topicsSource.map((row) => ({
    topic: row.topic,
    solvedCount: Number(row.solvedCount ?? row.solved_count ?? 0),
  }));

  const activity = computeActivityMetrics(dailySource, new Date(), { year, month });

  const eduList = nonEmptyList(profile?.education ?? profile?.edu);
  const primaryCollege = eduList[0]?.inst || (user.college && user.college !== "—" ? user.college : "");

  const lbGlobal = await getMongoUserGlobalRank(userId).catch(() => null);

  const basic = profile?.basic || {};
  const payload = {
    header: {
      username: user.username,
      fullName: basic.fullName || user.username,
      avatar: user.avatar || null,
      isPublic: Boolean(profile?.privacy?.isPublic ?? profile?.isPublic ?? false),
      type: profile?.type || "Student",
      college: primaryCollege || "—",
      country: basic.country || "",
      state: basic.state || "",
      city: basic.city || "",
      looking: basic.looking || "",
      title: basic.title || "",
      company: basic.company || "",
      links: {
        linkedin: profile?.links?.linkedin ?? profile?.res?.linkedin ?? "",
        portfolio: profile?.links?.portfolio ?? profile?.res?.portfolio ?? "",
        plat: profile?.platforms ?? profile?.plat ?? {},
      },
    },
    profileStrength,
    globalRank: lbGlobal?.rank ?? null,
    globalScore: lbGlobal?.score ?? 0,
    totalSolved,
    streak: activity.streak,
    bestStreak: activity.bestStreak,
    submissionsThisYear: activity.submissionsThisYear,
    activeDays: activity.activeDays,
    perPlatform,
    difficultySplit: {
      easy,
      medium,
      hard,
      total: totalSolved,
    },
    topTopics,
    heatmap: activity.heatmap,
    availableYears: activity.availableYears,
    skills: profile?.skills || {},
    education: nonEmptyList(profile?.education ?? profile?.edu),
    projects: nonEmptyList(profile?.projects ?? profile?.proj),
    achievements: nonEmptyList(profile?.achievements ?? profile?.ach),
    certifications: nonEmptyList(profile?.certifications ?? profile?.certs),
  };

  if (isDefaultView) {
    await setCacheJson(cacheKey, payload);
  }
  return payload;
}
