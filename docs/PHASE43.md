# AshkanHost — Phase 43

## Customer Account Health & Unified Service Center

Phase 43 introduces a customer-facing account health layer derived from real platform data.

### Features
- Account health score from 0–100.
- Derived health status: excellent, good, attention, critical, unknown.
- Service health summary.
- Open and urgent support ticket signals.
- Subscription and past-due signals.
- Latest SLA measurement vs contractual target.
- Active public incident signal.
- Health factor explanations.
- Historical health snapshots.
- 90-day snapshot retention.
- Persian RTL / English LTR customer UI.

### Routes
- `/fa/account-health`
- `/en/account-health`
- `GET /api/v1/customer/health`

### Worker
```bash
npm run db:migrate
npm run worker:customer-health
```

Environment:
```env
CUSTOMER_HEALTH_POLL_MS=3600000
```

The score is an operational guidance indicator. It does not replace contractual SLA terms or formal financial decisions.
