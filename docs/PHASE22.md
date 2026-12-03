# AshkanHost Phase 22 — Customer Hosting Control Panel

## Added
- Authenticated customer-owned hosting list at `/{locale}/my-hosting`.
- Customer-owned service detail and provisioning history at `/{locale}/my-hosting/[id]`.
- `GET /api/v1/customer/hosting` returns only services owned by the current session user.
- `POST /api/v1/customer/hosting` queues a `sync` job only for an owned, active service; duplicate queued/running sync jobs are rejected.
- Premium responsive customer portal visuals, Persian/English copy, RTL/LTR inherited from locale layout, and reduced-motion support.

## Important boundaries
- Service data is read from PostgreSQL. No disk/bandwidth consumption, uptime, or live server health is fabricated.
- Live usage and customer credential changes are intentionally not exposed until a secure provider-side metrics and credential handoff implementation exists.
- Customer sync requests are ownership-checked and queued; they do not directly call WHM from the web request.
- Suspend, terminate, password reset, file manager, and database management are not customer actions in this phase.

## Route
- `/fa/my-hosting`, `/en/my-hosting`
- `/fa/my-hosting/{service-id}`, `/en/my-hosting/{service-id}`

## API
- `GET /api/v1/customer/hosting`
- `POST /api/v1/customer/hosting` with `{ "serviceId": "<uuid>" }`

Requires a valid AshkanHost session and the Phase 20/21 database migrations.
