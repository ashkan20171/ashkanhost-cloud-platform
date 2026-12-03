-- Phase 24: customer domains, DNS records, hosting links and audit timeline
CREATE TABLE IF NOT EXISTS domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(253) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending','expired','suspended')),
  registrar VARCHAR(120) NOT NULL DEFAULT 'AshkanHost',
  expires_at DATE,
  auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
  transfer_locked BOOLEAN NOT NULL DEFAULT TRUE,
  nameservers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, name)
);
CREATE INDEX IF NOT EXISTS idx_domains_user ON domains(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_domains_expiry ON domains(expires_at);

CREATE TABLE IF NOT EXISTS dns_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  type VARCHAR(10) NOT NULL CHECK (type IN ('A','AAAA','CNAME','MX','TXT','SRV','NS')),
  name VARCHAR(253) NOT NULL,
  value TEXT NOT NULL,
  ttl INTEGER NOT NULL DEFAULT 300 CHECK (ttl BETWEEN 60 AND 86400),
  priority INTEGER CHECK (priority IS NULL OR priority BETWEEN 0 AND 65535),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_dns_records_domain ON dns_records(domain_id, type, name);

CREATE TABLE IF NOT EXISTS domain_hosting_links (
  domain_id UUID PRIMARY KEY REFERENCES domains(id) ON DELETE CASCADE,
  hosting_service_id UUID NOT NULL REFERENCES hosting_services(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(hosting_service_id)
);

CREATE TABLE IF NOT EXISTS domain_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_domain_events_domain ON domain_events(domain_id, created_at DESC);
