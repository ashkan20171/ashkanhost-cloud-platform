-- Phase 35: analytics and business intelligence foundations
CREATE INDEX IF NOT EXISTS idx_users_created_status ON users(created_at, status);
CREATE INDEX IF NOT EXISTS idx_services_created_status ON hosting_services(created_at, status);
CREATE INDEX IF NOT EXISTS idx_payments_succeeded_created ON payment_transactions(created_at, status) WHERE status = 'succeeded';
CREATE INDEX IF NOT EXISTS idx_tickets_updated_status ON support_tickets(updated_at, status);
CREATE INDEX IF NOT EXISTS idx_servers_status_capacity ON hosting_servers(status, enabled);
CREATE INDEX IF NOT EXISTS idx_subscriptions_period_status ON hosting_subscriptions(current_period_end, status);
