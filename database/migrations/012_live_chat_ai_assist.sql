CREATE TABLE IF NOT EXISTS support_chat_sessions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
 status VARCHAR(16) NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting','active','closed')),
 subject VARCHAR(160),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 closed_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS support_chat_messages (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id UUID NOT NULL REFERENCES support_chat_sessions(id) ON DELETE CASCADE,
 author_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 5000),
 author_kind VARCHAR(12) NOT NULL CHECK(author_kind IN ('customer','agent','system')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_status ON support_chat_sessions(user_id,status,updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON support_chat_messages(session_id,created_at);
