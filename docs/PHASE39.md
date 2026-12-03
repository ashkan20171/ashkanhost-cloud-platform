# AshkanHost — Phase 39

## Backup, Disaster Recovery & Business Continuity

Phase 39 adds a provider-neutral backup and recovery control plane without pretending that an external storage or infrastructure provider has completed an operation.

### Added
- Backup policies with schedule, retention, full/incremental mode, encryption and verification flags.
- Backup job queue and restore-point artifacts.
- Restore jobs with auditable lifecycle.
- Disaster Recovery Plans with RPO/RTO targets and runbook text.
- Recovery event timeline and backup incidents.
- Backup & Recovery admin center.
- Disaster Recovery admin dashboard.
- Provider webhook worker for backup, verification and restore operations.
- Retention cleanup based on artifact expiration.
- Notification-ready failure records through the existing notification architecture.

### Safety model
AshkanHost does not claim that a backup or restore succeeded merely because a local job was queued. Real execution requires `BACKUP_PROVIDER_WEBHOOK_URL`; provider responses are recorded and verification is tracked separately.

### Run
```bash
npm run db:migrate
npm run worker:backup-recovery
```

### Environment
```env
BACKUP_PROVIDER_WEBHOOK_URL=
BACKUP_RECOVERY_POLL_MS=30000
BACKUP_MAX_ATTEMPTS=3
BACKUP_RETENTION_SWEEP_MS=3600000
```

### Admin routes
- `/fa/admin/backups`
- `/en/admin/backups`
- `/fa/admin/disaster-recovery`
- `/en/admin/disaster-recovery`

### Database migration
`database/migrations/021_backup_disaster_recovery.sql`
