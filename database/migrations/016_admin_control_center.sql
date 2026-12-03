-- Phase 34: Admin control center
CREATE TABLE IF NOT EXISTS system_settings (
 key VARCHAR(120) PRIMARY KEY, value JSONB NOT NULL, is_secret BOOLEAN NOT NULL DEFAULT FALSE,
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS provider_registry (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), kind VARCHAR(32) NOT NULL CHECK (kind IN ('payment','email','sms','registrar','dns','hosting','ai')),
 name VARCHAR(120) NOT NULL, enabled BOOLEAN NOT NULL DEFAULT FALSE, config JSONB NOT NULL DEFAULT '{}'::jsonb,
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(kind,name)
);
CREATE TABLE IF NOT EXISTS feature_flags (
 key VARCHAR(120) PRIMARY KEY, enabled BOOLEAN NOT NULL DEFAULT FALSE, description VARCHAR(500),
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS admin_audit_log (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
 action VARCHAR(120) NOT NULL, resource VARCHAR(160) NOT NULL, metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at DESC);
INSERT INTO system_settings(key,value) VALUES
('brand','{"name":"AshkanHost","primaryColor":"#635bff","accentColor":"#14b8a6","favicon":""}'::jsonb),
('localization','{"defaultLocale":"fa","timezone":"Asia/Tehran","currency":"IRR"}'::jsonb),
('maintenance','{"enabled":false,"message":"AshkanHost is temporarily under maintenance."}'::jsonb)
ON CONFLICT(key) DO NOTHING;
INSERT INTO feature_flags(key,enabled,description) VALUES
('ai_support',true,'Enable AI-assisted support workflows'),('live_chat',true,'Enable live customer support chat'),
('provider_sync',true,'Enable external provider synchronization'),('maintenance_banner',false,'Show maintenance banner')
ON CONFLICT(key) DO NOTHING;
