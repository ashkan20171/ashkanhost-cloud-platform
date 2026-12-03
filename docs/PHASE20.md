# Phase 20 — Hosting Provisioning & Server Management

## Included
- PostgreSQL migration `003_hosting_infrastructure.sql` for server inventory, hosting services and provisioning jobs.
- Protected server inventory API: `GET/POST /api/v1/admin/servers`.
- Protected provisioning queue API: `GET/POST /api/v1/admin/provisioning`.
- Permission checks use `servers.view` and `servers.manage`; only authenticated roles with those permissions can access the endpoints.
- Audit events are written when servers are registered and provisioning jobs are queued.
- A server-side cPanel/WHM account-creation adapter that reads its base URL and API token from private environment variables.
- Admin pages at `/fa/admin/servers`, `/fa/admin/provisioning` and their English equivalents.
- Responsive visual treatment that retains the shared site footer and bilingual layout.

## Apply the migration
```bash
npm install
npm run db:migrate
```
The migration runner now applies `003_hosting_infrastructure.sql` after the previous migrations.

## API examples
Register a server (requires `servers.manage`):
```http
POST /api/v1/admin/servers
Content-Type: application/json

{"name":"EU Node 01","hostname":"node01.example.net","provider":"cpanel_whm","location":"Amsterdam","ipv4":"203.0.113.10","totalDiskGb":2000,"totalBandwidthTb":20}
```
Queue an operation for an existing service (requires `servers.manage`):
```http
POST /api/v1/admin/provisioning
Content-Type: application/json

{"serviceId":"00000000-0000-4000-8000-000000000000","action":"create"}
```
Supported actions: `create`, `suspend`, `unsuspend`, `terminate`, `sync`.

## WHM adapter configuration
Set `WHM_BASE_URL` and `WHM_API_TOKEN` in the server environment. Do not use `NEXT_PUBLIC_` variables. The adapter sends the API token in the Authorization header and account fields in a POST body. Validate certificates; do not disable TLS verification.

## Explicit limitations
- This phase does not execute queued jobs. A dedicated worker with atomic job claiming, retries, idempotency, encrypted secret storage, timeout controls and provider response validation is required before live operations.
- The WHM adapter is an integration foundation and is not yet wired to the queue worker.
- There is no automatic server monitoring/metrics collector yet. Server status and capacity are currently operator-managed fields.
- Do not use real customer domains or production credentials until a worker and end-to-end provider tests are in place.
