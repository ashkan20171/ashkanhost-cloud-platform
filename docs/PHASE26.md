# Phase 26 — Billing & Payment Gateway

## Delivered
- PostgreSQL schema for invoices, invoice items, wallets, wallet ledger entries, payment transactions, coupons and refund requests.
- Authenticated customer APIs for billing overview, invoices, wallet and transaction history.
- Invoice creation API with bounded item count, input validation and transactional writes.
- Checkout API supports atomic wallet payment. It locks the invoice and only marks an invoice paid for a completed wallet transaction.
- Gateway boundary (`PaymentGateway`) and fail-closed `UnconfiguredGateway` adapter. External gateway payments remain pending until a real provider and verified webhook are implemented.
- Persian-first bilingual finance screens now read the signed-in user's actual database records rather than sample amounts.
- Migration `008_billing_payments.sql`.

## Apply
```bash
npm install
npm run db:migrate
npm run dev
```

## API
- `GET /api/v1/billing/overview`
- `GET|POST /api/v1/billing/invoices`
- `GET|POST /api/v1/billing/wallet`
- `GET /api/v1/billing/transactions`
- `POST /api/v1/billing/checkout` with `{ "invoiceId": "...", "method": "wallet" | "gateway" }`

## Important payment safety boundary
No real payment provider credentials or provider-specific webhook signature rules are included. `gateway` checkout intentionally creates a pending transaction and does not mark an invoice paid. Wallet top-up also creates a pending payment intent and never credits funds. Configure a real gateway adapter, verify webhook signatures, enforce idempotency, and reconcile provider status before enabling live external payments. Refund requests are represented in the schema; provider execution and finance approval workflow are a subsequent phase.

Amounts are stored as integer minor units. The current default currency is `IRR`; the UI displays the currency code to avoid silently converting rial and toman.
- Refund request API validates transaction ownership and cumulative requested/processing/succeeded refund amounts against the original successful payment.
- Coupon validation API supports fixed discounts and percentage discounts represented in basis points (10000 = 100%). Coupon validation does not reserve or consume a coupon; that must happen atomically during a future invoice-application flow.
- Finance summary API is restricted to users with `billing.manage` permission.

Additional endpoints:
- `POST /api/v1/billing/refunds`
- `POST /api/v1/billing/coupons`
- `GET /api/v1/billing/admin/summary`
