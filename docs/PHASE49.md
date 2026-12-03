# Phase 49 — Webhooks & Integration Hub

AshkanHost now provides a provider-neutral integration layer for outbound operational events. Administrators can register trusted HTTPS endpoints, subscribe them to event types, and deliver signed JSON webhooks with retry handling.

## Safety
- Secrets are stored server-side and never returned by the admin GET endpoint.
- Deliveries use HMAC-SHA256 signatures in `X-AshkanHost-Signature`.
- Failed providers are retried with bounded exponential backoff and eventually marked failed.
- No delivery is reported as successful unless the provider returns a successful HTTP response.

## Commands
```bash
npm run db:migrate
npm run worker:integrations
```

Environment:
```env
INTEGRATION_WORKER_POLL_MS=30000
INTEGRATION_MAX_ATTEMPTS=5
```
