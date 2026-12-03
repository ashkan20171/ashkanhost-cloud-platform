CREATE TABLE IF NOT EXISTS api_rate_limit_windows (
  api_key_id BIGINT NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
  window_start TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (api_key_id, window_start)
);
CREATE INDEX IF NOT EXISTS idx_api_rate_limit_windows_start ON api_rate_limit_windows(window_start);

CREATE TABLE IF NOT EXISTS api_usage_events (
  id BIGSERIAL PRIMARY KEY,
  api_key_id BIGINT REFERENCES api_keys(id) ON DELETE SET NULL,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  status_code INTEGER,
  duration_ms INTEGER,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_api_usage_events_key_created ON api_usage_events(api_key_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_events_user_created ON api_usage_events(user_id,created_at DESC);
