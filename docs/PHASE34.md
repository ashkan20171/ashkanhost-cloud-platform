# Phase 34 — Advanced Admin Control Center

Centralized administration foundation for system settings, provider registry, feature flags and admin audit events.

## Migration
`database/migrations/016_admin_control_center.sql`

## API
`GET/PATCH /api/v1/admin/settings`

Requires `settings.manage` permission.

## Admin UI
`/[locale]/admin/settings`

The UI exposes configuration metadata without exposing secret values. Provider credentials should remain in environment variables or a secrets manager.
