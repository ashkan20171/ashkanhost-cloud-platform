-- Phase 41: SLA management, measurements and service credits
CREATE TABLE IF NOT EXISTS sla_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(120) UNIQUE NOT NULL,
  target_uptime NUMERIC(6,3) NOT NULL CHECK (target_uptime > 0 AND target_uptime <= 100),
  measurement_window VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (measurement_window IN ('monthly','quarterly')),
  service_credit_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS sla_policy_components (
  policy_id UUID NOT NULL REFERENCES sla_policies(id) ON DELETE CASCADE,
  component_id UUID NOT NULL REFERENCES status_components(id) ON DELETE CASCADE,
  PRIMARY KEY(policy_id, component_id)
);
CREATE TABLE IF NOT EXISTS customer_sla_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES sla_policies(id) ON DELETE RESTRICT,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','ended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_customer_sla ON customer_sla_assignments(user_id) WHERE status='active';
CREATE TABLE IF NOT EXISTS sla_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id UUID NOT NULL REFERENCES sla_policies(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  uptime_percent NUMERIC(8,5) NOT NULL CHECK (uptime_percent >= 0 AND uptime_percent <= 100),
  downtime_minutes INTEGER NOT NULL DEFAULT 0 CHECK (downtime_minutes >= 0),
  excluded_minutes INTEGER NOT NULL DEFAULT 0 CHECK (excluded_minutes >= 0),
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source VARCHAR(40) NOT NULL DEFAULT 'status_incidents',
  UNIQUE(policy_id, period_start, period_end)
);
CREATE TABLE IF NOT EXISTS service_credit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES sla_policies(id) ON DELETE RESTRICT,
  measurement_id UUID REFERENCES sla_measurements(id) ON DELETE SET NULL,
  requested_credit_percent NUMERIC(7,3) NOT NULL DEFAULT 0 CHECK (requested_credit_percent >= 0),
  approved_credit_percent NUMERIC(7,3) CHECK (approved_credit_percent >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','paid','cancelled')),
  reason TEXT NOT NULL DEFAULT '',
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sla_assignments_user ON customer_sla_assignments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_sla_measurements_policy_period ON sla_measurements(policy_id, period_start DESC);
CREATE INDEX IF NOT EXISTS idx_service_credit_user_status ON service_credit_requests(user_id, status, created_at DESC);
INSERT INTO sla_policies(name,slug,target_uptime,service_credit_tiers) VALUES
('Standard 99.9%','standard-99-9',99.900,'[{"below":99.9,"credit":5},{"below":99.0,"credit":10},{"below":95.0,"credit":25}]'::jsonb)
ON CONFLICT(slug) DO NOTHING;
INSERT INTO sla_policy_components(policy_id,component_id)
SELECT p.id,c.id FROM sla_policies p CROSS JOIN status_components c
WHERE p.slug='standard-99-9' AND c.slug IN ('hosting-infrastructure','customer-portal','api')
ON CONFLICT DO NOTHING;
