import { queryPg } from "../db/postgres.js";

/**
 * Replaces snapshot rows for a given (scope, scopeKey) in Postgres.
 */
export async function replaceLeaderboardSnapshots(scope, scopeKey, entries = []) {
  await queryPg(
    `DELETE FROM leaderboard_snapshots WHERE scope = $1 AND scope_key = $2`,
    [scope, scopeKey]
  );

  if (entries.length === 0) return;

  const values = [];
  const placeholders = [];
  let idx = 1;

  for (const entry of entries) {
    placeholders.push(
      `($${idx}, $${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4}, $${idx + 5}, $${idx + 6}, $${idx + 7}, $${idx + 8})`
    );
    values.push(
      scope,
      scopeKey,
      entry.userId,
      entry.username,
      entry.college || "—",
      entry.avatar || null,
      entry.score,
      entry.rank,
      JSON.stringify(entry.breakdown || {})
    );
    idx += 9;
  }

  await queryPg(
    `INSERT INTO leaderboard_snapshots
       (scope, scope_key, user_id, username, college, avatar, score, rank, breakdown)
     VALUES ${placeholders.join(", ")}`,
    values
  );
}

/**
 * Queries paginated leaderboard snapshots from Postgres (fallback when Redis is cold).
 */
export async function queryLeaderboardSnapshots(
  scope,
  scopeKey,
  { page = 1, limit = 20 }
) {
  const offset = (page - 1) * limit;

  const [countRes, rowsRes] = await Promise.all([
    queryPg(
      `SELECT COUNT(*)::int AS total
       FROM leaderboard_snapshots
       WHERE scope = $1 AND scope_key = $2`,
      [scope, scopeKey]
    ),
    queryPg(
      `SELECT user_id, username, college, avatar, score, rank, breakdown, computed_at
       FROM leaderboard_snapshots
       WHERE scope = $1 AND scope_key = $2
       ORDER BY rank ASC
       LIMIT $3 OFFSET $4`,
      [scope, scopeKey, limit, offset]
    ),
  ]);

  const total = Number(countRes.rows?.[0]?.total || 0);
  const entries = (rowsRes.rows || []).map((row) => ({
    userId: row.user_id,
    username: row.username,
    college: row.college || "—",
    avatar: row.avatar || null,
    score: Number(row.score || 0),
    rank: Number(row.rank),
    breakdown: row.breakdown || {},
  }));

  return { total, entries };
}
