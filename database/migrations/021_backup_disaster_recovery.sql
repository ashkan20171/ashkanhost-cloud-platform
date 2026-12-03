-- Phase 39: Backup, Disaster Recovery & Business Continuity
CREATE TABLE IF NOT EXISTS backup_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  target_type VARCHAR(24) NOT NULL CHECK (target_type IN ('database','hosting_service','server_config','server')),
  target_id UUID,
  schedule_minutes INTEGER NOT NULL DEFAULT 1440 CHECK (schedule_minutes >= 5),
  retention_days INTEGER NOT NULL DEFAULT 30 CHECK (retention_days >= 1),
  backup_mode VARCHAR(16) NOT NULL DEFAULT 'full' CHECK (backup_mode IN ('full','incremental')),
  encryption_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  verification_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  rpo_minutes INTEGER NOT NULL DEFAULT 1440 CHECK (rpo_minutes >= 1),
  rto_minutes INTEGER NOT NULL DEFAULT 240 CHECK (rto_minutes >= 1),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_scheduled_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_backup_policies_due ON backup_policies(enabled, next_run_at);
CREATE INDEX IF NOT EXISTS idx_backup_policies_target ON backup_policies(target_type, target_id);

CREATE TABLE IF NOT EXISTS backup_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id UUID REFERENCES backup_policies(id) ON DELETE SET NULL,
  target_type VARCHAR(24) NOT NULL,
  target_id UUID,
  action VARCHAR(24) NOT NULL CHECK (action IN ('backup','verify','cleanup')),
  mode VARCHAR(16) NOT NULL DEFAULT 'full' CHECK (mode IN ('full','incremental')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','skipped','cancelled')),
  attempts INTEGER NOT NULL DEFAULT 0,
  provider_job_id VARCHAR(200),
  artifact_id UUID,
  last_error VARCHAR(1200),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_backup_jobs_queue ON backup_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_backup_jobs_target ON backup_jobs(target_type, target_id, created_at DESC);

CREATE TABLE IF NOT EXISTS backup_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES backup_jobs(id) ON DELETE SET NULL,
  policy_id UUID REFERENCES backup_policies(id) ON DELETE SET NULL,
  target_type VARCHAR(24) NOT NULL,
  target_id UUID,
  storage_provider VARCHAR(80) NOT NULL DEFAULT 'external-provider',
  object_key VARCHAR(600),
  checksum VARCHAR(255),
  size_bytes BIGINT,
  encrypted BOOLEAN NOT NULL DEFAULT TRUE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','passed','failed','skipped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_backup_artifacts_target ON backup_artifacts(target_type, target_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_backup_artifacts_expiry ON backup_artifacts(expires_at) WHERE expires_at IS NOT NULL;

ALTER TABLE backup_jobs ADD CONSTRAINT fk_backup_jobs_artifact FOREIGN KEY (artifact_id) REFERENCES backup_artifacts(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS restore_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artifact_id UUID NOT NULL REFERENCES backup_artifacts(id) ON DELETE RESTRICT,
  target_type VARCHAR(24) NOT NULL,
  target_id UUID,
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','cancelled','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0,
  provider_job_id VARCHAR(200),
  last_error VARCHAR(1200),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_restore_jobs_queue ON restore_jobs(status, created_at);

CREATE TABLE IF NOT EXISTS disaster_recovery_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(180) NOT NULL,
  scope VARCHAR(24) NOT NULL DEFAULT 'platform' CHECK (scope IN ('platform','server','service')),
  scope_id UUID,
  rpo_minutes INTEGER NOT NULL DEFAULT 1440 CHECK (rpo_minutes >= 1),
  rto_minutes INTEGER NOT NULL DEFAULT 240 CHECK (rto_minutes >= 1),
  priority INTEGER NOT NULL DEFAULT 100 CHECK (priority >= 1),
  runbook TEXT NOT NULL DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_tested_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_dr_plans_priority ON disaster_recovery_plans(enabled, priority);

CREATE TABLE IF NOT EXISTS recovery_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(40) NOT NULL,
  severity VARCHAR(16) NOT NULL DEFAULT 'info' CHECK (severity IN ('info','warning','critical')),
  backup_job_id UUID REFERENCES backup_jobs(id) ON DELETE SET NULL,
  restore_job_id UUID REFERENCES restore_jobs(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES disaster_recovery_plans(id) ON DELETE SET NULL,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recovery_events_time ON recovery_events(created_at DESC);

CREATE TABLE IF NOT EXISTS backup_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_job_id UUID REFERENCES backup_jobs(id) ON DELETE CASCADE,
  severity VARCHAR(16) NOT NULL DEFAULT 'warning' CHECK (severity IN ('warning','critical')),
  title VARCHAR(240) NOT NULL,
  details VARCHAR(2000) NOT NULL DEFAULT '',
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_backup_incidents_open ON backup_incidents(resolved_at, created_at DESC);
