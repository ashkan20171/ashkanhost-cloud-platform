-- Phase 25: provider abstraction, external lookup and DNS health history
CREATE TABLE IF NOT EXISTS domain_provider_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  action VARCHAR(32) NOT NULL CHECK (action IN ('availability','register','renew','transfer','nameservers','dns_sync')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','processing','succeeded','failed','blocked')),
  request_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  result_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_code VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_domain_provider_jobs_domain ON domain_provider_jobs(domain_id, created_at DESC);

CREATE TABLE IF NOT EXISTS domain_health_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  check_type VARCHAR(24) NOT NULL CHECK (check_type IN ('dns','rdap')),
  status VARCHAR(20) NOT NULL CHECK (status IN ('healthy','warning','failed','unknown')),
  result JSONB NOT NULL DEFAULT '{}'::jsonb,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_domain_health_checks_domain ON domain_health_checks(domain_id, checked_at DESC);
