-- Phase 45: Privacy & Data Rights Center
CREATE TABLE IF NOT EXISTS privacy_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_type VARCHAR(24) NOT NULL CHECK (request_type IN ('export','deletion','access')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','processing','completed','rejected','cancelled')),
  reason TEXT NOT NULL DEFAULT '',
  result JSONB,
  rejection_reason TEXT,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_user ON privacy_requests(user_id, requested_at DESC);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_queue ON privacy_requests(status, requested_at) WHERE status IN ('queued','processing');

CREATE TABLE IF NOT EXISTS privacy_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  analytics_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  personalization_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  marketing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO privacy_preferences(user_id)
SELECT id FROM users ON CONFLICT(user_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS privacy_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  request_id UUID REFERENCES privacy_requests(id) ON DELETE SET NULL,
  event_type VARCHAR(40) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_privacy_events_user ON privacy_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_privacy_events_request ON privacy_events(request_id, created_at DESC);
