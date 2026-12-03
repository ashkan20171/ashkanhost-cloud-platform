-- Phase 37: Infrastructure Monitoring & Server Intelligence
ALTER TABLE hosting_servers ADD COLUMN IF NOT EXISTS monitor_url TEXT;
ALTER TABLE hosting_servers ADD COLUMN IF NOT EXISTS last_health_check_at TIMESTAMPTZ;
ALTER TABLE hosting_servers ADD COLUMN IF NOT EXISTS last_healthy_at TIMESTAMPTZ;
ALTER TABLE hosting_servers ADD COLUMN IF NOT EXISTS last_health_latency_ms INTEGER;
ALTER TABLE hosting_servers ADD COLUMN IF NOT EXISTS health_status VARCHAR(20) NOT NULL DEFAULT 'unknown' CHECK (health_status IN ('unknown','healthy','degraded','down'));

CREATE TABLE IF NOT EXISTS server_monitoring_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID NOT NULL REFERENCES hosting_servers(id) ON DELETE CASCADE,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  latency_ms INTEGER,
  cpu_percent NUMERIC(5,2),
  memory_percent NUMERIC(5,2),
  disk_percent NUMERIC(5,2),
  load_1 NUMERIC(10,2),
  status VARCHAR(20) NOT NULL CHECK (status IN ('healthy','degraded','down','unknown')),
  source VARCHAR(30) NOT NULL DEFAULT 'agent' CHECK (source IN ('agent','http','cpanel_whm','manual')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_server_metrics_server_time ON server_monitoring_metrics(server_id, checked_at DESC);

CREATE TABLE IF NOT EXISTS server_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID NOT NULL REFERENCES hosting_servers(id) ON DELETE CASCADE,
  incident_type VARCHAR(40) NOT NULL,
  severity VARCHAR(12) NOT NULL DEFAULT 'warning' CHECK (severity IN ('info','warning','critical')),
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','acknowledged','resolved')),
  title VARCHAR(240) NOT NULL,
  details TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_server_incidents_status ON server_incidents(status, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_server_incidents_server ON server_incidents(server_id, started_at DESC);

CREATE TABLE IF NOT EXISTS server_monitoring_thresholds (
  server_id UUID PRIMARY KEY REFERENCES hosting_servers(id) ON DELETE CASCADE,
  cpu_warning_percent NUMERIC(5,2) NOT NULL DEFAULT 80,
  memory_warning_percent NUMERIC(5,2) NOT NULL DEFAULT 85,
  disk_warning_percent NUMERIC(5,2) NOT NULL DEFAULT 85,
  latency_warning_ms INTEGER NOT NULL DEFAULT 500,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO server_monitoring_thresholds(server_id)
SELECT id FROM hosting_servers s
WHERE NOT EXISTS (SELECT 1 FROM server_monitoring_thresholds t WHERE t.server_id=s.id);
