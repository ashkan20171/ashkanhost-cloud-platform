-- Phase 43: customer account health snapshots
CREATE TABLE IF NOT EXISTS customer_health_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 100),
  status VARCHAR(16) NOT NULL CHECK (status IN ('excellent','good','attention','critical','unknown')),
  active_services INTEGER NOT NULL DEFAULT 0,
  unhealthy_services INTEGER NOT NULL DEFAULT 0,
  open_tickets INTEGER NOT NULL DEFAULT 0,
  urgent_tickets INTEGER NOT NULL DEFAULT 0,
  active_subscriptions INTEGER NOT NULL DEFAULT 0,
  past_due_subscriptions INTEGER NOT NULL DEFAULT 0,
  sla_uptime_percent NUMERIC(8,5),
  sla_target_percent NUMERIC(8,5),
  public_incidents INTEGER NOT NULL DEFAULT 0,
  factors JSONB NOT NULL DEFAULT '[]'::jsonb,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_customer_health_user_time ON customer_health_snapshots(user_id, calculated_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_customer_health_user_latest ON customer_health_snapshots(user_id, calculated_at);
