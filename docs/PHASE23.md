# AshkanHost Phase 23 — Advanced Hosting Management

## Added
- Provider-backed hosting metrics foundation on customer service detail.
- Customer-owned provider sync API for metrics, DNS, SSL, PHP and backup capability checks.
- PostgreSQL fields for provider metadata, metrics timestamp, SSL/PHP/DNS/backup status.
- Provisioning worker support for `provider_sync` jobs.
- cPanel/WHM `accountsummary` integration for disk/bandwidth usage when the provider exposes it.
- Advanced customer hosting UI with service tools, resource cards, DNS/backup sections and operation history.
- No fabricated resource, SSL, PHP, DNS or backup values.

## Important boundaries
- Only the metrics feature performs a concrete cPanel/WHM read in this phase.
- DNS, SSL, PHP and backup are capability-sync placeholders and intentionally do not invent values or mutate provider state.
- Password changes, file manager, database management, DNS mutation, SSL issuance and backup restore remain disabled until dedicated provider adapters and authorization flows exist.

## Routes
- `/{locale}/my-hosting/{id}`
- `POST /api/v1/customer/hosting/{id}` with `{ "feature": "metrics|dns|ssl|php|backup" }`

## Migration
- `database/migrations/005_customer_hosting_advanced.sql`
