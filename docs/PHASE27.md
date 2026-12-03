# Phase 27 — Finance administration & subscriptions

## Delivered
- Subscription schema for monthly, quarterly, semiannual and annual billing periods.
- Idempotency ledger linking each subscription billing period to a generated invoice.
- Customer subscription overview at `/{locale}/subscriptions`.
- Finance administration workspace at `/{locale}/admin/billing`, guarded by `billing.manage`.
- Admin review actions for refund requests, subscription suspend/activate/cancel and coupon enable/disable; invoice voiding is supported by the admin API for unpaid invoices.
- Audit events for administrative finance actions.
- Recurring invoice worker (`npm run worker:subscriptions`) that generates an invoice seven days before renewal and advances the subscription billing period.

## Important operational boundaries
- The renewal worker creates invoices only. It does not charge cards or wallet balances, and it does not automatically suspend hosting services.
- Schedule the worker using a trusted system scheduler after applying migration 009.
- Refund approval changes the refund workflow state; an external gateway refund must be executed and verified by a provider adapter before money is returned.
- Customer-facing self-service cancellation and auto-renewal controls are not enabled in this phase.
