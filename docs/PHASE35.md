# Phase 35 — Advanced Analytics & Business Intelligence

Phase 35 adds a PostgreSQL-backed analytics workspace for administrators.

## Scope

- Executive KPI dashboard
- Revenue, MRR and ARR metrics
- Customer acquisition and active customer metrics
- Hosting service metrics
- Support volume and average resolution time
- Subscription churn proxy
- Server health/capacity view
- Disk and bandwidth utilization
- Revenue/customer/ticket daily trend
- Business funnel
- CSV export

## Routes

- `/{locale}/admin/analytics`
- `GET /api/v1/admin/analytics?days=30`
- `GET /api/v1/admin/analytics?days=30&format=csv`

The API requires an authenticated session with `dashboard.view`.

## Data integrity

Metrics are calculated from PostgreSQL tables already introduced by previous phases. No synthetic business values are generated. The server-health percentage is explicitly a capacity/availability proxy based on enabled servers currently marked online; it is not a historical uptime SLA metric.

## Migration

`database/migrations/017_analytics_business_intelligence.sql`

Run:

```bash
npm run db:migrate
```
