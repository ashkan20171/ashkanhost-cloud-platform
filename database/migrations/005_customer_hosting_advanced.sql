-- Phase 23: provider-backed customer hosting metrics and management foundation
ALTER TABLE hosting_services
  ADD COLUMN IF NOT EXISTS provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS last_metrics_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ssl_status VARCHAR(40),
  ADD COLUMN IF NOT EXISTS php_version VARCHAR(30),
  ADD COLUMN IF NOT EXISTS nameservers JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS backup_status VARCHAR(40);

ALTER TABLE provisioning_jobs DROP CONSTRAINT IF EXISTS provisioning_jobs_action_check;
ALTER TABLE provisioning_jobs ADD CONSTRAINT provisioning_jobs_action_check CHECK (action IN ('create','suspend','unsuspend','terminate','sync','provider_sync'));
CREATE INDEX IF NOT EXISTS idx_hosting_services_metrics ON hosting_services(last_metrics_at DESC);
