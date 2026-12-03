-- Phase 33: notification center, preferences, deliveries and omnichannel events
CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(32) NOT NULL CHECK (category IN ('service','billing','ticket','domain','security','marketing','system')),
  email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  push_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sms_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, category)
);
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(32) NOT NULL CHECK (category IN ('service','billing','ticket','domain','security','marketing','system')),
  title VARCHAR(180) NOT NULL,
  body VARCHAR(4000) NOT NULL,
  href VARCHAR(500),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, read_at) WHERE read_at IS NULL;
CREATE TABLE IF NOT EXISTS notification_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  channel VARCHAR(16) NOT NULL CHECK (channel IN ('email','push','sms')),
  status VARCHAR(16) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0,
  provider_message_id VARCHAR(200),
  last_error VARCHAR(1000),
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(notification_id, channel)
);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_queue ON notification_deliveries(status, created_at);
INSERT INTO notification_preferences(user_id, category, email_enabled, push_enabled, sms_enabled)
SELECT u.id, c.category,
  CASE WHEN c.category='marketing' THEN FALSE ELSE TRUE END,
  CASE WHEN c.category='marketing' THEN FALSE ELSE TRUE END,
  FALSE
FROM users u CROSS JOIN (VALUES ('service'),('billing'),('ticket'),('domain'),('security'),('marketing'),('system')) c(category)
ON CONFLICT(user_id, category) DO NOTHING;
