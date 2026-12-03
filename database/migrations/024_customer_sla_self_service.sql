-- Phase 42: Customer SLA self-service and entitlement history
CREATE TABLE IF NOT EXISTS sla_customer_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assignment_id UUID REFERENCES customer_sla_assignments(id) ON DELETE SET NULL,
  event_type VARCHAR(40) NOT NULL CHECK (event_type IN ('assignment_started','credit_requested','credit_cancelled','credit_paid')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sla_customer_events_user ON sla_customer_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sla_customer_events_assignment ON sla_customer_events(assignment_id, created_at DESC);
