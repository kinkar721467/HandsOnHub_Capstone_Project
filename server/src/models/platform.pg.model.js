import { queryPg } from "../db/postgres.js";

/**
 * Fetches all platform dashboard data for a user using 3 batched SQL queries
 * (no N+1 per-platform queries).
 */
export async function getUserPlatformDashboardData(userId) {
  const uid = String(userId);

  const [accountsRes, activityRes, topicsRes] = await Promise.all([
    queryPg(
      `SELECT
         pa.id,
         pa.platform,
         pa.handle,
         pa.verified,
         pa.last_synced_at,
         pa.last_sync_status,
         COALESCE(ps.total_solved, 0)::int AS total_solved,
         COALESCE(ps.easy_solved, 0)::int AS easy_solved,
         COALESCE(ps.medium_solved, 0)::int AS medium_solved,
         COALESCE(ps.hard_solved, 0)::int AS hard_solved,
         ps.rating,
         ps.rank
       FROM platform_accounts pa
       LEFT JOIN platform_stats ps ON ps.account_id = pa.id
       WHERE pa.user_id = $1
       ORDER BY pa.platform ASC`,
      [uid]
    ),
    queryPg(
      `SELECT
         da.activity_date::text AS activity_date,
         SUM(da.count)::int AS count
       FROM daily_activity da
       INNER JOIN platform_accounts pa ON pa.id = da.account_id
       WHERE pa.user_id = $1
         AND da.activity_date >= CURRENT_DATE - INTERVAL '364 days'
       GROUP BY da.activity_date
       ORDER BY da.activity_date ASC`,
      [uid]
    ),
    queryPg(
      `SELECT
         ts.topic,
         SUM(ts.solved_count)::int AS solved_count
       FROM topic_stats ts
       INNER JOIN platform_accounts pa ON pa.id = ts.account_id
       WHERE pa.user_id = $1
       GROUP BY ts.topic
       ORDER BY solved_count DESC
       LIMIT 20`,
      [uid]
    ),
  ]);

  return {
    accounts: accountsRes.rows || [],
    dailyActivity: activityRes.rows || [],
    topicStats: topicsRes.rows || [],
  };
}

/**
 * Fetches verified platform accounts and 365-day daily activity for a batch of users
 * in 2 SQL queries (zero N+1 queries).
 */
export async function getBatchPlatformDataForUsers(userIds = []) {
  if (userIds.length === 0) {
    return { byUser: new Map() };
  }

  const ids = userIds.map(String);
  const [accountsRes, activityRes] = await Promise.all([
    queryPg(
      `SELECT
         pa.user_id,
         pa.platform,
         pa.verified,
         COALESCE(ps.total_solved, 0)::int AS total_solved,
         COALESCE(ps.easy_solved, 0)::int AS easy_solved,
         COALESCE(ps.medium_solved, 0)::int AS medium_solved,
         COALESCE(ps.hard_solved, 0)::int AS hard_solved,
         ps.rating
       FROM platform_accounts pa
       LEFT JOIN platform_stats ps ON ps.account_id = pa.id
       WHERE pa.user_id = ANY($1::text[])
         AND pa.verified = TRUE`,
      [ids]
    ),
    queryPg(
      `SELECT
         pa.user_id,
         da.activity_date::text AS activity_date,
         SUM(da.count)::int AS count
       FROM daily_activity da
       INNER JOIN platform_accounts pa ON pa.id = da.account_id
       WHERE pa.user_id = ANY($1::text[])
         AND pa.verified = TRUE
         AND da.activity_date >= CURRENT_DATE - INTERVAL '364 days'
       GROUP BY pa.user_id, da.activity_date`,
      [ids]
    ),
  ]);

  const byUser = new Map();
  for (const uid of ids) {
    byUser.set(uid, { accounts: [], dailyActivity: [] });
  }

  for (const row of accountsRes.rows || []) {
    const bucket = byUser.get(String(row.user_id));
    if (bucket) bucket.accounts.push(row);
  }
  for (const row of activityRes.rows || []) {
    const bucket = byUser.get(String(row.user_id));
    if (bucket) bucket.dailyActivity.push(row);
  }

  return { byUser };
}
