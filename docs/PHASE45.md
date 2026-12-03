# AshkanHost — Phase 45

## Privacy & Data Rights Center

Phase 45 adds a customer-facing privacy and data request center with provider-neutral asynchronous exports.

### Features
- Privacy preference storage
- Data export and access requests
- Administrative deletion-request review queue
- Export snapshots generated from real PostgreSQL account data
- Seven-day expiry for completed export snapshots
- Privacy event timeline
- Customer privacy center and admin privacy queue
- Persian RTL / English LTR

### Routes
- `/fa/privacy`, `/en/privacy`
- `/fa/admin/privacy`, `/en/admin/privacy`
- `GET/POST /api/v1/privacy`
- `GET /api/v1/privacy/export/:id`
- `GET/POST /api/v1/admin/privacy`

### Worker
```bash
npm run db:migrate
npm run worker:privacy
```

Environment:
```env
PRIVACY_WORKER_POLL_MS=300000
```

### Safety
Exports intentionally omit password hashes, TOTP secrets and recovery-code hashes. Deletion is a review workflow and is never executed automatically by the customer UI.
