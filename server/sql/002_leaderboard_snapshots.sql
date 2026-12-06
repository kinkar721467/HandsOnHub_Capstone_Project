CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  id BIGSERIAL PRIMARY KEY,
  scope VARCHAR(20) NOT NULL,
  scope_key VARCHAR(120) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  username VARCHAR(32) NOT NULL,
  college VARCHAR(160) DEFAULT '—',
  avatar TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  rank INTEGER NOT NULL,
  breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (scope, scope_key, user_id)
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_snapshots_lookup
  ON leaderboard_snapshots (scope, scope_key, rank ASC);
