-- Phase 19: role seeds and authentication indexes
INSERT INTO roles(code,title) VALUES
 ('customer','Customer'),('support','Support'),('sales','Sales'),('finance','Finance'),
 ('server_manager','Server Manager'),('content_manager','Content Manager'),('admin','Administrator'),('super_admin','Super Administrator')
ON CONFLICT(code) DO NOTHING;
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_actor_created ON audit_events(actor_user_id,created_at DESC);
