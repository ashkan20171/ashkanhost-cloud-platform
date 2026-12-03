-- Phase 28: gateway operations, webhook idempotency and collection lifecycle
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS checkout_url TEXT;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS attempt_number INTEGER NOT NULL DEFAULT 1;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS settled_at TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_provider_reference ON payment_transactions(provider, provider_reference) WHERE provider_reference IS NOT NULL;
CREATE TABLE IF NOT EXISTS payment_webhook_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), provider VARCHAR(60) NOT NULL,
 event_key VARCHAR(180) NOT NULL, provider_reference VARCHAR(180), event_status VARCHAR(20) NOT NULL,
 payload JSONB NOT NULL DEFAULT '{}'::jsonb, processed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(provider,event_key)
);
CREATE TABLE IF NOT EXISTS invoice_collection_attempts (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
 attempt_number INTEGER NOT NULL, outcome VARCHAR(20) NOT NULL CHECK(outcome IN ('queued','succeeded','failed','skipped')),
 reason TEXT NOT NULL DEFAULT '', next_attempt_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(invoice_id,attempt_number)
);
CREATE TABLE IF NOT EXISTS service_billing_actions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), subscription_id UUID NOT NULL REFERENCES hosting_subscriptions(id) ON DELETE CASCADE,
 action VARCHAR(24) NOT NULL CHECK(action IN ('suspension_requested','suspended','reactivation_requested','reactivated','cancelled')),
 reason TEXT NOT NULL DEFAULT '', actor_user_id UUID REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_payment_webhook_unprocessed ON payment_webhook_events(processed_at,created_at);
CREATE INDEX IF NOT EXISTS idx_collection_due ON invoice_collection_attempts(outcome,next_attempt_at);
