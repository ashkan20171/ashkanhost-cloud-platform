-- Phase 32: support operations, skills, workload, feedback and SLA events
CREATE TABLE IF NOT EXISTS support_agent_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  skills TEXT[] NOT NULL DEFAULT '{}',
  max_open_tickets INTEGER NOT NULL DEFAULT 20 CHECK (max_open_tickets BETWEEN 1 AND 200),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS support_ticket_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  agent_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assignment_type VARCHAR(16) NOT NULL CHECK (assignment_type IN ('automatic','manual')),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_assignments_ticket ON support_ticket_assignments(ticket_id, created_at DESC);
CREATE TABLE IF NOT EXISTS support_sla_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  event_type VARCHAR(32) NOT NULL CHECK (event_type IN ('approaching_deadline','breached','first_response_breached','resolved')),
  due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(ticket_id,event_type)
);
CREATE TABLE IF NOT EXISTS support_ticket_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL UNIQUE REFERENCES support_tickets(id) ON DELETE CASCADE,
  customer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment VARCHAR(2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE support_canned_replies ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
CREATE INDEX IF NOT EXISTS idx_support_profiles_available ON support_agent_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_support_feedback_created ON support_ticket_feedback(created_at DESC);

-- Bootstrap existing support-capable accounts; administrators can tune skills/capacity later.
INSERT INTO support_agent_profiles(user_id, skills, max_open_tickets, is_available)
SELECT id, ARRAY['technical','billing','sales','domains','hosting'], 20, TRUE
FROM users WHERE role IN ('support','admin','super_admin')
ON CONFLICT(user_id) DO NOTHING;
