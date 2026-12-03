-- Phase 38: Infrastructure Automation & Incident Response
CREATE TABLE IF NOT EXISTS maintenance_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID REFERENCES hosting_servers(id) ON DELETE CASCADE,
  title VARCHAR(240) NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','active','completed','cancelled')),
  suppress_incidents BOOLEAN NOT NULL DEFAULT TRUE,
  suppress_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at)
);
CREATE INDEX IF NOT EXISTS idx_maintenance_windows_time ON maintenance_windows(starts_at, ends_at, status);
CREATE INDEX IF NOT EXISTS idx_maintenance_windows_server ON maintenance_windows(server_id, starts_at, ends_at);

CREATE TABLE IF NOT EXISTS incident_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES server_incidents(id) ON DELETE CASCADE,
  event_type VARCHAR(40) NOT NULL,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_incident_events_incident_time ON incident_events(incident_id, created_at DESC);

CREATE TABLE IF NOT EXISTS remediation_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID NOT NULL REFERENCES hosting_servers(id) ON DELETE CASCADE,
  incident_id UUID REFERENCES server_incidents(id) ON DELETE SET NULL,
  action VARCHAR(40) NOT NULL CHECK (action IN ('restart_service','restart_server','drain_server')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','skipped','cancelled')),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error VARCHAR(1000),
  provider_job_id VARCHAR(200),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_remediation_jobs_queue ON remediation_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_remediation_jobs_server ON remediation_jobs(server_id, created_at DESC);

ALTER TABLE server_incidents ADD COLUMN IF NOT EXISTS acknowledged_at TIMESTAMPTZ;
ALTER TABLE server_incidents ADD COLUMN IF NOT EXISTS acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE server_incidents ADD COLUMN IF NOT EXISTS suppressed BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE server_incidents ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ;
