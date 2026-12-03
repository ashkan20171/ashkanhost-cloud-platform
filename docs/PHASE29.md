# AshkanHost — Phase 29: Support Center & Customer Experience

## Delivered
- PostgreSQL-backed support ticket list and creation, scoped to the authenticated customer.
- Persistent ticket conversations with staff-only internal-message filtering in the API.
- SLA policy table and first-response due timestamp assigned at ticket creation.
- Staff queue ordered by priority and age, with status changes and audit events.
- Customer ticket conversation and reply UI.
- Persian RTL / English LTR support operations screen.
- Related service/domain reference columns on tickets for the next integration step.
- Canned reply and attachment metadata tables as foundations.

## Migration
Run `npm run db:migrate` to apply `011_support_center_advanced.sql`.

## Routes
- `GET/POST /api/v1/support/tickets`
- `GET/POST /api/v1/support/tickets/:id/messages`
- `GET/PATCH /api/v1/admin/support`
- `/:locale/admin/support`

## Important limitations
- Attachment metadata schema is present, but secure object storage upload/download is not wired yet.
- Canned replies are stored as a foundation; management UI is not included yet.
- SLA deadlines are recorded, but background breach escalation and staff notification delivery are a subsequent phase.
- Live chat / WebSocket transport and AI auto-replies are not included in this phase.
- The admin support route requires the existing `tickets.manage` permission.
