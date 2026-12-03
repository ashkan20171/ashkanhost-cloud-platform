# Phase 38 — Infrastructure Automation & Incident Response

This phase adds the operational response layer on top of Phase 37 monitoring.

## Added
- Maintenance windows with incident/notification suppression.
- Incident acknowledgement and resolution workflow.
- Incident timeline/event records.
- Remediation job queue for restart_service, restart_server and drain_server.
- Provider-neutral remediation webhook adapter.
- Incident response worker with retries and provider-safe fallback.
- Admin incident API and maintenance-window API.
- Notification creation for unsuppressed infrastructure incidents.

## Safety
AshkanHost does not directly restart arbitrary servers. Remediation is queued and executed only when `INFRA_REMEDIATION_WEBHOOK_URL` is configured. Without a configured provider, jobs are marked `skipped` rather than pretending recovery happened.

## Environment
```env
INFRA_REMEDIATION_WEBHOOK_URL=
INCIDENT_RESPONSE_POLL_MS=30000
REMEDIATION_MAX_ATTEMPTS=3
```

## Run
```bash
npm run db:migrate
npm run worker:incident-response
```
