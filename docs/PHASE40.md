# AshkanHost — Phase 40

## Public Status Page & Service Communication

Phase 40 adds a provider-neutral public status system for transparent customer communication.

### Delivered
- Public bilingual status page: `/fa/status` and `/en/status`
- Public component health states
- Public incident timeline and updates
- Admin status control center: `/fa/admin/status` and `/en/admin/status`
- Component status management
- Incident monitoring/resolution controls
- PostgreSQL migration `022_status_page_sla.sql`
- Lightweight status worker
- Permission checks for admin operations
- No fabricated infrastructure telemetry

### Run
```bash
npm run db:migrate
npm run worker:status
```

### Environment
```env
STATUS_WORKER_POLL_MS=60000
```
