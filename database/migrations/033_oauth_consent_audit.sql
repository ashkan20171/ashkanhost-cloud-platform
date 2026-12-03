ALTER TABLE oauth_consents ADD COLUMN IF NOT EXISTS last_reviewed_at TIMESTAMPTZ;
ALTER TABLE oauth_consents ADD COLUMN IF NOT EXISTS last_reviewed_ip INET;
CREATE INDEX IF NOT EXISTS idx_oauth_consents_active ON oauth_consents(user_id,revoked_at);
