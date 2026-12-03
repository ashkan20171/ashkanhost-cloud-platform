CREATE TABLE IF NOT EXISTS status_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) UNIQUE NOT NULL,
  description TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'operational' CHECK (status IN ('operational','degraded','partial_outage','major_outage','maintenance')),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS status_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(240) NOT NULL,
  slug VARCHAR(180) UNIQUE NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'investigating' CHECK (status IN ('investigating','identified','monitoring','resolved')),
  impact VARCHAR(24) NOT NULL DEFAULT 'minor' CHECK (impact IN ('minor','major','critical')),
  message TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS status_incident_components (
  incident_id UUID NOT NULL REFERENCES status_incidents(id) ON DELETE CASCADE,
  component_id UUID NOT NULL REFERENCES status_components(id) ON DELETE CASCADE,
  PRIMARY KEY (incident_id, component_id)
);
CREATE TABLE IF NOT EXISTS status_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES status_incidents(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL,
  message TEXT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS status_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(320) UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_status_incidents_public ON status_incidents(is_public, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_status_updates_incident ON status_updates(incident_id, created_at DESC);
INSERT INTO status_components(name,slug,description,display_order) VALUES
('Website','website','Main customer website and portal',1),
('Customer Portal','customer-portal','Account, services and billing portal',2),
('Hosting Infrastructure','hosting-infrastructure','Hosting servers and provisioning layer',3),
('DNS & Domains','dns-domains','Domain registration and DNS services',4),
('API','api','Public and internal API availability',5)
ON CONFLICT (slug) DO NOTHING;
