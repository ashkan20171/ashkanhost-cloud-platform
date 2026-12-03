# Phase 33 — Notifications & Omnichannel Communication

## Scope
- Persistent notification center backed by PostgreSQL.
- Per-user category preferences for Email, Push/In-App and SMS.
- Delivery queue with retries and provider status.
- Notification dispatch worker using optional HTTP provider webhooks.
- Customer notification center and persistent settings UI.

## Run
```bash
npm install
npm run db:migrate
npm run dev
npm run worker:notifications
```

Configure `NOTIFICATION_EMAIL_WEBHOOK_URL` and `NOTIFICATION_SMS_WEBHOOK_URL` to connect external providers. Push/In-App delivery is marked sent by the internal dispatcher because the notification is already persisted for the authenticated customer portal.
