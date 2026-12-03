-- Phase 20: hosting infrastructure and auditable provisioning queue
CREATE TABLE IF NOT EXISTS hosting_servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  hostname VARCHAR(253) NOT NULL UNIQUE,
  provider VARCHAR(30) NOT NULL DEFAULT 'manual' CHECK (provider IN ('manual','cpanel_whm')),
  location VARCHAR(120) NOT NULL DEFAULT '',
  ipv4 INET,
  status VARCHAR(20) NOT NULL DEFAULT 'maintenance' CHECK (status IN ('online','offline','maintenance','warning')),
  total_disk_gb INTEGER NOT NULL DEFAULT 0 CHECK (total_disk_gb >= 0),
  used_disk_gb NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (used_disk_gb >= 0),
  total_bandwidth_tb NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_bandwidth_tb >= 0),
  used_bandwidth_tb NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (used_bandwidth_tb >= 0),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS hosting_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  server_id UUID REFERENCES hosting_servers(id) ON DELETE SET NULL,
  plan_slug VARCHAR(80) NOT NULL,
  domain VARCHAR(253) NOT NULL,
  username VARCHAR(32),
  external_account_id VARCHAR(120),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','suspended','terminated','failed')),
  disk_limit_mb INTEGER NOT NULL DEFAULT 0,
  bandwidth_limit_mb INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_hosting_services_user ON hosting_services(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hosting_services_server ON hosting_services(server_id, status);
CREATE TABLE IF NOT EXISTS provisioning_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES hosting_services(id) ON DELETE CASCADE,
  action VARCHAR(20) NOT NULL CHECK (action IN ('create','suspend','unsuspend','terminate','sync')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','cancelled')),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), started_at TIMESTAMPTZ, finished_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_provisioning_queue ON provisioning_jobs(status, created_at) WHERE status IN ('queued','failed');
CREATE INDEX IF NOT EXISTS idx_provisioning_service ON provisioning_jobs(service_id, created_at DESC);
