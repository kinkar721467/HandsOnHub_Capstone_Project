import { computeActivityMetrics } from "./dashboard.service.js";

/**
 * Transparent scoring weights and anti-gaming caps exposed in API responses.
 */
export const LEADERBOARD_FORMULA = {
  weights: {
    easy: 1,
    medium: 3,
    hard: 7,
    unclassified: 2,
    ratingPerPointAbove1200: 0.25,
    streakPerDay: 2,
    weeklySubmission: 5,
  },
  caps: {
    maxRatingBonus: 1000,
    maxStreakDays: 100,
    maxDailySubmissions: 50,
    maxPlatformSolved: 5000,
  },
  eligibility: [
    "Explicit leaderboardOptIn enabled",
    "Active account status",
    "At least one verified platform account",
  ],
};

/**
 * Computes global and weekly leaderboard scores for a user from their verified
 * platform accounts and daily activity, applying anti-gaming caps.
 */
export function computeUserLeaderboardScores(
  { accounts = [], dailyActivity = [] },
  now = new Date()
) {
  const verifiedAccounts = accounts.filter((acc) => Boolean(acc.verified));
  if (verifiedAccounts.length === 0) {
    return null;
  }

  let easy = 0;
  let medium = 0;
  let hard = 0;
  let unclassified = 0;
  let maxRating = 0;

  for (const acc of verifiedAccounts) {
    const e = Math.min(Number(acc.easy_solved || 0), LEADERBOARD_FORMULA.caps.maxPlatformSolved);
    const m = Math.min(Number(acc.medium_solved || 0), LEADERBOARD_FORMULA.caps.maxPlatformSolved);
    const h = Math.min(Number(acc.hard_solved || 0), LEADERBOARD_FORMULA.caps.maxPlatformSolved);
    const total = Math.min(Number(acc.total_solved || 0), LEADERBOARD_FORMULA.caps.maxPlatformSolved);
    const unc = Math.max(0, total - (e + m + h));

    easy += e;
    medium += m;
    hard += h;
    unclassified += unc;

    const r = Number(acc.rating || 0);
    if (r > maxRating) maxRating = r;
  }

  const difficultyScore =
    easy * LEADERBOARD_FORMULA.weights.easy +
    medium * LEADERBOARD_FORMULA.weights.medium +
    hard * LEADERBOARD_FORMULA.weights.hard +
    unclassified * LEADERBOARD_FORMULA.weights.unclassified;

  const rawRatingBonus =
    maxRating > 1200
      ? Math.round((maxRating - 1200) * LEADERBOARD_FORMULA.weights.ratingPerPointAbove1200)
      : 0;
  const ratingBonus = Math.min(rawRatingBonus, LEADERBOARD_FORMULA.caps.maxRatingBonus);

  // Anti-gaming: cap each day's submission count
  const cappedDaily = dailyActivity.map((row) => ({
    activity_date: row.activity_date,
    count: Math.min(
      Math.max(0, Number(row.count || 0)),
      LEADERBOARD_FORMULA.caps.maxDailySubmissions
    ),
  }));

  const { streak } = computeActivityMetrics(cappedDaily, now);
  const cappedStreak = Math.min(streak, LEADERBOARD_FORMULA.caps.maxStreakDays);
  const streakBonus = cappedStreak * LEADERBOARD_FORMULA.weights.streakPerDay;

  // Weekly submissions (last 7 days inclusive)
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const sevenDaysAgoStr = new Date(todayUtc.getTime() - 6 * 86_400_000)
    .toISOString()
    .slice(0, 10);

  let weeklySubmissions = 0;
  for (const row of cappedDaily) {
    const dStr = String(row.activity_date).slice(0, 10);
    if (dStr >= sevenDaysAgoStr) {
      weeklySubmissions += row.count;
    }
  }

  const globalScore = difficultyScore + ratingBonus + streakBonus;
  const weeklyScore =
    weeklySubmissions * LEADERBOARD_FORMULA.weights.weeklySubmission + streakBonus;

  return {
    globalScore,
    weeklyScore,
    breakdown: {
      totalSolved: easy + medium + hard + unclassified,
      easy,
      medium,
      hard,
      unclassified,
      difficultyScore,
      ratingBonus,
      streakBonus,
      weeklySubmissions,
      streak: cappedStreak,
      verifiedPlatforms: verifiedAccounts.length,
    },
  };
}
