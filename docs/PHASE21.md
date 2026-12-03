# AshkanHost Phase 21 — Provisioning Worker & WHM Execution

## What changed
- Added migration `004_provisioning_worker.sql` for job leases, worker identity, retry scheduling, idempotency keys and bounded result metadata.
- Added a standalone Node worker using PostgreSQL `FOR UPDATE SKIP LOCKED` to claim jobs safely across multiple worker instances.
- Added WHM API execution for create, suspend, unsuspend, terminate and sync actions.
- Added exponential retry scheduling, bounded error text, audit events and graceful shutdown.
- Added `npm run worker:provisioning`.

## Setup
1. Apply migrations: `npm run db:migrate`.
2. Configure `DATABASE_URL`, `WHM_BASE_URL`, `WHM_USERNAME` and `WHM_API_TOKEN` in the worker environment.
3. Use a restricted WHM API token with only the required account-management permissions. Do not expose it to browser code or commit it.
4. Start the web app separately with `npm run dev` and the worker with `npm run worker:provisioning`.

## Safety and operational notes
- The worker only processes jobs explicitly placed in the queue by an authorized admin API.
- `terminate` is destructive. Restrict `servers.manage`, require a separate confirmation in the admin UI, and consider adding an approval step before enabling it in production.
- Create retries check WHM for an existing matching domain before attempting account creation. This reduces duplicate creation risk but is not a provider-side idempotency guarantee.
- Generated account passwords are not stored or logged. A separate secure credential handoff/reset flow is required before customer self-service access.
- Provider calls use HTTPS and a 25-second timeout. Keep WHM reachable only from trusted worker hosts and rotate tokens regularly.
- Failed jobs retry with exponential backoff and become `failed` after `PROVISIONING_MAX_ATTEMPTS`.
- Test against a staging WHM server before production. Verify provider response formats and account state transitions for your WHM version.

## Limitations
This phase introduces an executable worker and WHM adapter, but does not claim a live WHM integration has been verified. A configured WHM endpoint, token, server, and staging test are required. The worker currently expects the hosting service to have an assigned online `cpanel_whm` server and a preselected username.
