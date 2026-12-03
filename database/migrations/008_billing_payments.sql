-- Phase 26: auditable billing, wallet ledger and payment gateway foundation
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  currency CHAR(3) NOT NULL DEFAULT 'IRR', balance_minor BIGINT NOT NULL DEFAULT 0 CHECK (balance_minor >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), invoice_number BIGSERIAL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id), status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','unpaid','partially_paid','paid','void','overdue')),
  currency CHAR(3) NOT NULL DEFAULT 'IRR', subtotal_minor BIGINT NOT NULL DEFAULT 0 CHECK(subtotal_minor >= 0),
  discount_minor BIGINT NOT NULL DEFAULT 0 CHECK(discount_minor >= 0), tax_minor BIGINT NOT NULL DEFAULT 0 CHECK(tax_minor >= 0),
  total_minor BIGINT NOT NULL DEFAULT 0 CHECK(total_minor >= 0), paid_minor BIGINT NOT NULL DEFAULT 0 CHECK(paid_minor >= 0),
  due_at TIMESTAMPTZ, description TEXT NOT NULL DEFAULT '', metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK(paid_minor <= total_minor)
);
CREATE TABLE IF NOT EXISTS invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description VARCHAR(240) NOT NULL, quantity NUMERIC(12,3) NOT NULL DEFAULT 1 CHECK(quantity > 0),
  unit_amount_minor BIGINT NOT NULL CHECK(unit_amount_minor >= 0), total_minor BIGINT NOT NULL CHECK(total_minor >= 0),
  reference_type VARCHAR(40), reference_id UUID, metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE IF NOT EXISTS payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id), invoice_id UUID REFERENCES invoices(id),
  wallet_id UUID REFERENCES wallets(id), provider VARCHAR(60) NOT NULL, provider_reference VARCHAR(180),
  idempotency_key VARCHAR(120) UNIQUE, status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','authorized','succeeded','failed','refunded','cancelled')),
  amount_minor BIGINT NOT NULL CHECK(amount_minor > 0), currency CHAR(3) NOT NULL DEFAULT 'IRR',
  gateway_payload JSONB NOT NULL DEFAULT '{}'::jsonb, failure_reason TEXT, verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS wallet_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id UUID NOT NULL REFERENCES wallets(id), transaction_id UUID REFERENCES payment_transactions(id),
  entry_type VARCHAR(20) NOT NULL CHECK(entry_type IN ('credit','debit','refund','adjustment')),
  amount_minor BIGINT NOT NULL CHECK(amount_minor > 0), balance_after_minor BIGINT NOT NULL CHECK(balance_after_minor >= 0),
  description VARCHAR(240) NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS billing_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code VARCHAR(48) NOT NULL UNIQUE, discount_type VARCHAR(12) NOT NULL CHECK(discount_type IN ('percent','fixed')),
  discount_value BIGINT NOT NULL CHECK(discount_value > 0), currency CHAR(3) NOT NULL DEFAULT 'IRR', max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0, starts_at TIMESTAMPTZ, expires_at TIMESTAMPTZ, is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS payment_refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), transaction_id UUID NOT NULL REFERENCES payment_transactions(id),
  amount_minor BIGINT NOT NULL CHECK(amount_minor > 0), status VARCHAR(20) NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','processing','succeeded','rejected')),
  reason TEXT NOT NULL DEFAULT '', provider_reference VARCHAR(180), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_invoices_user_created ON invoices(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_due ON invoices(status,due_at);
CREATE INDEX IF NOT EXISTS idx_payments_user_created ON payment_transactions(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_provider_ref ON payment_transactions(provider,provider_reference);
CREATE INDEX IF NOT EXISTS idx_wallet_entries_wallet_created ON wallet_entries(wallet_id,created_at DESC);
