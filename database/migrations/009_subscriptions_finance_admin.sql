-- Phase 27: subscription lifecycle and finance operations
CREATE TABLE IF NOT EXISTS hosting_subscriptions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id), service_id UUID REFERENCES hosting_services(id) ON DELETE SET NULL,
 domain_id UUID REFERENCES domains(id) ON DELETE SET NULL, plan_name VARCHAR(160) NOT NULL, amount_minor BIGINT NOT NULL CHECK(amount_minor>0), currency CHAR(3) NOT NULL DEFAULT 'IRR',
 billing_interval VARCHAR(16) NOT NULL CHECK(billing_interval IN ('monthly','quarterly','semiannual','annual')),
 status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK(status IN ('active','past_due','suspended','cancelled','expired')),
 auto_renew BOOLEAN NOT NULL DEFAULT TRUE, current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(), current_period_end TIMESTAMPTZ NOT NULL,
 next_invoice_at TIMESTAMPTZ, grace_until TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS subscription_invoice_runs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), subscription_id UUID NOT NULL REFERENCES hosting_subscriptions(id) ON DELETE CASCADE,
 period_start TIMESTAMPTZ NOT NULL, period_end TIMESTAMPTZ NOT NULL, invoice_id UUID NOT NULL REFERENCES invoices(id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(subscription_id,period_start)
);
CREATE TABLE IF NOT EXISTS billing_admin_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), actor_user_id UUID REFERENCES users(id), entity_type VARCHAR(40) NOT NULL, entity_id UUID NOT NULL,
 action VARCHAR(60) NOT NULL, details JSONB NOT NULL DEFAULT '{}'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_due ON hosting_subscriptions(status,next_invoice_at) WHERE auto_renew=TRUE;
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON hosting_subscriptions(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_refunds_review ON payment_refunds(status,created_at DESC);
