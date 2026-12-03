# AshkanHost — Phase 26

Premium bilingual hosting management platform built with Next.js, React and TypeScript. Phase 20 adds server inventory, hosting service and provisioning queue schemas, protected server-management APIs, and a server-side cPanel/WHM adapter foundation. It builds on PostgreSQL-backed authentication and audit logging. The premium homepage, animations, RTL/LTR support and global footer from previous phases are retained.

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Configure `DATABASE_URL` and set `AUTH_SECRET` to a random secret of at least 32 characters.
3. Install dependencies: `npm install`.
4. Apply database migrations: `npm run db:migrate`.
5. Start: `npm run dev`.

## Docker
Set `POSTGRES_PASSWORD` and `AUTH_SECRET`, then run `docker compose up --build -d`. Apply migrations using `docker compose exec ashkanhost npm run db:migrate`.

## Authentication API
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

Public sign-up creates customer accounts only. No default admin credentials are shipped. See [docs/PHASE19.md](docs/PHASE19.md) and [docs/PHASE20.md](docs/PHASE20.md) for setup and security limitations.

## Validation
Optional WHM settings: configure `WHM_BASE_URL` and `WHM_API_TOKEN` only in the server environment. Never expose these values with a `NEXT_PUBLIC_` prefix. The queue is not executed automatically in this phase.

Run `npm run typecheck`, `npm run lint`, and `npm run build` after installing dependencies and configuring the database environment.

## Phase 21 — Provisioning Worker

Apply database migrations with `npm run db:migrate`, configure the WHM environment variables, then run `npm run worker:provisioning` in a separate process. See `docs/PHASE21.md` for security requirements and limitations.


## Phase 23 — Customer Hosting Control Panel

Customer service overview and detail pages are available at `/fa/my-hosting` and `/en/my-hosting`. The authenticated customer API only returns services owned by the current account. Customers may queue a safe status-sync request for their own active service. Live usage metrics are not displayed until connected to a verified provider metrics source. See `docs/PHASE22.md`.


## Phase 23
Advanced customer hosting management and provider-backed metrics foundation. See `docs/PHASE23.md`.


## Phase 24 — Domain & DNS Management
Customer-owned domains, DNS records, nameservers, renewal/transfer settings, hosting connections and an auditable domain timeline are now backed by PostgreSQL. See `docs/PHASE24.md`.


## Phase 26 — Billing & Payment Gateway
Provider-neutral registrar adapter contract, live DNS and RDAP inspection, persisted health-check history, and a bilingual domain intelligence panel. Registrar transactions remain disabled until a registrar-specific API mapping and credentials are configured and tested. See `docs/PHASE25.md`.


## Phase 26 — Billing & Payments

See [docs/PHASE26.md](docs/PHASE26.md) for invoice, wallet, transaction, checkout, coupon validation, refund requests, finance summary APIs and payment-provider safety boundaries. Apply database migration with `npm run db:migrate`.


## Phase 27 — Finance administration & subscriptions

- Admin finance workspace: `/{locale}/admin/billing` (requires `billing.manage`).
- Customer subscriptions: `/{locale}/subscriptions`.
- Migration: `009_subscriptions_finance_admin.sql`.
- Recurring invoice worker: `npm run worker:subscriptions` (run periodically with a scheduler). It creates renewal invoices; it does not charge a payment method or suspend a service automatically.
- Finance actions are recorded in `billing_admin_events`.

## Phase 29 — Support Center & Customer Experience

Phase 29 adds database-backed customer support tickets and conversations, staff ticket queue, priority/status operations, first-response SLA timestamps, and audit logging. Apply migration `011_support_center_advanced.sql` with `npm run db:migrate`. See [docs/PHASE29.md](docs/PHASE29.md) for routes and current integration boundaries.

## Phase 31 — Live Chat & AI Support Assist

Apply migration `012_live_chat_ai_assist.sql` with `npm run db:migrate`. The support center now includes authenticated live-chat sessions with five-second polling and a rule-based first-response assistant for common hosting, billing, and DNS questions. See `docs/PHASE30.md` for API and operational details. This is not a WebSocket or external LLM integration.


## Phase 31 — Real-time Communication & AI Intelligence

See `docs/PHASE31.md` for SSE chat streaming, typing presence, optional AI provider configuration, and staff ticket triage. Apply migrations with `npm run db:migrate`.


## Phase 32 — Advanced Support Operations

Apply database migrations with `npm run db:migrate`. Configure `PRIVATE_UPLOAD_DIR` to a persistent private directory for support attachments. Run `npm run worker:support-sla` periodically (for example every five minutes) to record approaching and breached SLA events. Support agents must have a `support_agent_profiles` row to be eligible for automatic assignment; see `docs/PHASE32.md`.


## Phase 32 — Advanced Support Operations

Apply database migrations with `npm run db:migrate`. Configure `PRIVATE_UPLOAD_DIR` to a persistent private directory for support attachments. Run `npm run worker:support-sla` periodically (for example every five minutes) to record approaching and breached SLA events. Support agents must have a `support_agent_profiles` row to be eligible for automatic assignment; see `docs/PHASE32.md`.


## Phase 34
Advanced Admin Control Center: centralized settings, provider registry, feature flags and audit foundation.


## Phase 36
Advanced Analytics & Business Intelligence: live PostgreSQL-backed executive KPIs, revenue/customer/support/infrastructure analytics, funnel view and CSV export at `/{locale}/admin/analytics`. Apply migration `017_analytics_business_intelligence.sql` with `npm run db:migrate`.

## Phase 38 — Infrastructure Monitoring & Server Intelligence

Phase 38 adds the infrastructure monitoring foundation. Server health is measured from an explicitly configured `monitor_url`; optional telemetry fields (`cpuPercent`, `memoryPercent`, `diskPercent`, `load1`) are accepted from the monitoring endpoint. The platform never fabricates resource telemetry. Run `npm run worker:monitoring` to execute health checks and incident detection.

## Phase 38 — Infrastructure Automation & Incident Response
- Maintenance windows with incident/notification suppression.
- Incident acknowledgement/resolution and event timeline.
- Provider-neutral remediation queue with retry policy.
- Admin incident center and maintenance APIs.
- Infrastructure incident notifications.

## Phase 39 — Backup, Disaster Recovery & Business Continuity

AshkanHost now includes a provider-neutral backup/recovery control plane with backup policies, restore points, verification, retention, restore jobs, disaster recovery plans, RPO/RTO tracking, recovery events, and backup incident management.

Run the worker with `npm run worker:backup-recovery`. Configure `BACKUP_PROVIDER_WEBHOOK_URL` only when a trusted backup provider adapter is ready. The platform never reports an external backup/restore as successful without provider confirmation.

## Phase 40 — Public Status & Service Communication

AshkanHost now includes a bilingual public status page, service component health management, public incident timelines, and an admin status operations center. Run `npm run db:migrate` and optionally `npm run worker:status` to enable the status maintenance worker.

## Phase 41 — SLA Management & Service Credits

Phase 41 adds SLA policies, customer assignments, uptime measurements derived from the status incident timeline, service-credit requests, admin review operations, and a dedicated SLA worker.

## Phase 43 — Customer Account Health & Unified Service Center

Added a real-data customer health center with service, support, subscription, SLA and public incident signals, historical snapshots, and a dedicated customer health worker. See `docs/PHASE43.md`.

## Phase 44 — Customer Command Center

Phase 44 adds a unified Customer 360 command center at `/fa/command-center` and `/en/command-center`. It aggregates the customer's hosting services, subscriptions, support tickets, account-health snapshot, active SLA, public incidents, and unread notifications through a single authenticated API. The page preserves Persian RTL / English LTR behavior and links each operational area to its existing self-service workflow.

### New API
- `GET /api/v1/customer/command-center`

### New UI
- `/fa/command-center`
- `/en/command-center`

The command center is read-only and uses live PostgreSQL data; it does not fabricate service, billing, support, SLA, or incident state.

## Phase 45 — Privacy & Data Rights Center
Customer privacy preferences, data export/access requests, deletion-review workflow, privacy events and expiring export snapshots are now available.


## Phase 46 — Premium Public Homepage
- Added a premium announcement bar and upgraded public homepage header experience.
- Added responsive auto-playing hero slider with three product stories, manual controls, animated dashboard visual, and Persian/English support.
- Preserved the existing premium homepage sections and global SiteFooter.
- Version bumped to 0.46.0.


## Phase 47 — SEO, Accessibility & Performance Foundation
- Locale-aware metadata, Open Graph/Twitter cards, sitemap and robots support.
- Homepage skip link, focus-visible accessibility and reduced-motion support.
- Public status strip connected to the existing status page.
- Version 0.47.0.

## Phase 48 — PWA & Mobile Experience
- Installable Progressive Web App manifest and icons.
- Service worker with app-shell/offline fallback caching.
- Locale-aware offline page.
- Install prompt with Persian/English UI.
- Mobile-first standalone app metadata and theme.

## Phase 49 — Webhooks & Integration Hub
- Added secure integration endpoints and HMAC-SHA256 signed webhook delivery.
- Added webhook event and delivery queues with retries and provider-safe failure handling.
- Added admin Integration Hub at `/fa/admin/integrations` and `/en/admin/integrations`.
- Run `npm run db:migrate` and `npm run worker:integrations` to enable delivery processing.
- Configure `INTEGRATION_WORKER_POLL_MS` and `INTEGRATION_MAX_ATTEMPTS` as needed.

## Phase 50 — Developer API & API Keys
Customer-managed API keys, least-privilege scopes, hashed key storage, expiration, revocation, usage audit events, and the developer verification endpoint are now available.

## Phase 51 — API Rate Limiting & Usage Analytics

Phase 51 adds per-API-key hourly rate limiting, standard rate-limit response headers, API usage event logging, and an authenticated developer usage summary. Configure `API_RATE_LIMIT_PER_HOUR` (default `1000`). Run `npm run db:migrate` to apply migration 029.

## Phase 52 — Developer API Portal & OpenAPI

AshkanHost now includes a developer-facing API documentation portal, an OpenAPI 3.0.3 document at `/api/openapi`, and a secure quick API Explorer for the authenticated developer endpoint. Rate-limit behavior and Bearer API-key usage are documented alongside the Phase 50-51 developer platform.

## Phase 53 — Developer Applications & OAuth 2.0 Foundation

AshkanHost now supports first-party Developer Applications with secure OAuth authorization-code flow, HTTPS redirect URI validation, S256 PKCE, one-time authorization codes, scoped access tokens, and one-time client-secret display.


## Phase 54 — OAuth Token Lifecycle

Refresh Token Rotation, token revocation, introspection, consent records, security events and Developer Token Lifecycle dashboard.

Version: 0.54.0

## Phase 55 — OAuth Security Hardening

Phase 55 adds mandatory PKCE defaults, OAuth client authentication via Basic auth, token-endpoint rate limiting, refresh-token family reuse detection, security events, and consent revocation.

See `docs/PHASE55.md` for details.

## Phase 56 — OAuth Connected Apps & Consent Center

Phase 56 adds a customer-facing connected-app security center for reviewing OAuth grants and revoking application access. Migration `033_oauth_consent_audit.sql` adds audit metadata for consent records.


## Phase 57 — OAuth Consent & Authorization Approval

Phase 57 completes the end-user OAuth authorization experience with an explicit approval screen, approve/deny decisions, consent re-validation, scope visibility, and authorization audit events.

### Highlights
- Premium OAuth consent screen at `/fa/oauth/authorize` and `/en/oauth/authorize`
- Explicit approve / deny decision before issuing an authorization code
- Existing consent and requested-scope validation
- S256 PKCE enforcement retained
- Customer-facing app identity and requested scope display
- OAuth authorization decision audit events
- Public developer-app metadata endpoint for the consent UI

## Phase 58 — OAuth App Lifecycle & Secret Rotation

Phase 58 adds developer application lifecycle controls: secure editing of OAuth metadata, application enable/disable, one-time Client Secret rotation, token revocation on secret rotation, and lifecycle audit events.

Migration: `034_oauth_app_lifecycle.sql`
Version: `0.58.0`
"# ashkanhost-cloud-platform" 
