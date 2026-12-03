# AshkanHost — Phase 41

## SLA Management & Service Credits

Phase 41 adds policy-based SLA management, customer SLA assignments, measurable uptime periods based on public status incidents, and auditable service-credit requests.

### New migration
- `database/migrations/023_sla_service_credits.sql`

### Worker
- `scripts/workers/sla-worker.mjs`
- `npm run worker:sla`

### APIs
- `GET/POST /api/v1/admin/sla`
- `GET/POST /api/v1/sla`

### Admin UI
- `/fa/admin/sla`
- `/en/admin/sla`

The SLA engine is provider-neutral and does not fabricate uptime. Measurements are derived from recorded status incidents and are recalculated by the worker.
