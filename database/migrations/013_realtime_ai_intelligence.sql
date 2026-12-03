ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS ai_topic VARCHAR(40);
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS ai_priority_score SMALLINT CHECK (ai_priority_score BETWEEN 0 AND 100);
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS ai_triaged_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS support_chat_presence (
  session_id UUID NOT NULL REFERENCES support_chat_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_typing BOOLEAN NOT NULL DEFAULT FALSE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(session_id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_chat_presence_seen ON support_chat_presence(session_id,last_seen_at DESC);
CREATE TABLE IF NOT EXISTS support_ai_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ticket_id UUID REFERENCES support_tickets(id) ON DELETE SET NULL,
  interaction_type VARCHAR(30) NOT NULL,
  provider VARCHAR(80) NOT NULL DEFAULT 'rules',
  topic VARCHAR(40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_ai_created ON support_ai_interactions(created_at DESC);
