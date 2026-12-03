ALTER TABLE developer_apps ADD COLUMN IF NOT EXISTS pkce_required BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE oauth_refresh_tokens ADD COLUMN IF NOT EXISTS family_id UUID;
ALTER TABLE oauth_refresh_tokens ADD COLUMN IF NOT EXISTS reused_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_oauth_refresh_family ON oauth_refresh_tokens(family_id);
CREATE TABLE IF NOT EXISTS oauth_security_events (
  id BIGSERIAL PRIMARY KEY,
  app_id BIGINT REFERENCES developer_apps(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type VARCHAR(60) NOT NULL,
  ip_address INET,
  user_agent TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_oauth_security_events_created ON oauth_security_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_oauth_security_events_app ON oauth_security_events(app_id,created_at DESC);
CREATE TABLE IF NOT EXISTS oauth_endpoint_rate_limits (
  bucket_key VARCHAR(180) PRIMARY KEY,
  window_started_at TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
