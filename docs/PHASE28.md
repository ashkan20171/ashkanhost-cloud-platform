# Phase 28 — Payment Gateway Integration & Automated Collections

## Delivered
- Provider-based hosted-checkout contract and a generic HTTPS/HMAC HTTP adapter.
- Checkout now creates a pending payment attempt, calls the configured provider and stores its hosted checkout URL and provider reference.
- Signed webhook endpoint: `POST /api/v1/billing/webhooks/{provider}` using `X-Payment-Signature: sha256=<hex HMAC-SHA256>` over the exact raw request body.
- Webhook event idempotency, transaction settlement and invoice balance updates in one database transaction.
- Payment attempt tracking and collection follow-up records.
- Collection/dunning worker marks overdue invoices and linked subscriptions as `past_due`, queues follow-ups and requests review of suspension after grace period.
- No direct service suspension is performed by the dunning worker; an operator/provisioning workflow must approve and execute it.

## Generic gateway contract
`POST PAYMENT_GATEWAY_CREATE_URL` receives JSON `{ amount, currency, orderId, callbackUrl, description }`, plus optional Bearer API key and `Idempotency-Key`. It must return `{ redirectUrl, reference }` (or `{ paymentUrl, paymentId }`). The redirect URL must be HTTPS.

Webhook JSON must include `eventId` (or `id`), `reference` (or `paymentId`) and `status` (`paid`/`succeeded`/`success` or `failed`/`cancelled`). Signature is HMAC-SHA256 hex using `PAYMENT_GATEWAY_SECRET`.

## Configuration
Set `PAYMENT_PROVIDER_NAME`, `PAYMENT_GATEWAY_CREATE_URL`, `PAYMENT_GATEWAY_API_KEY` and a random `PAYMENT_GATEWAY_SECRET` of at least 32 characters. Configure the provider to send signed events to `/api/v1/billing/webhooks/<provider-name>`.

## Commands
- `npm run db:migrate`
- `npm run worker:collections`

Schedule the collection worker with Windows Task Scheduler or a trusted server scheduler. Do not run it as an untrusted public endpoint.

## Operational boundaries
- This generic adapter is a contract, not a certification for any particular bank or payment institution. Map each selected provider's actual request, response and signature specification before enabling production payments.
- No saved-card/tokenized recurring charge is implemented; renewal invoices still require a user-initiated checkout.
- Refund execution and bank settlement reconciliation require provider-specific endpoints and credentials.
- Grace-period expiry creates a suspension request only. It does not automatically interrupt hosting services.
