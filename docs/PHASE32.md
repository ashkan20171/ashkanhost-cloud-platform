# AshkanHost — Phase 32

## Advanced Support Operations & Customer Experience

This phase adds operational support capabilities on top of the existing ticket/chat foundation.

### Database
- `014_support_operations.sql`: agent profiles and skills, assignment history, idempotent SLA events, and customer feedback.
- Apply through `npm run db:migrate`.

### APIs
- `POST /api/v1/admin/support/assign`: auto-assign by department skill, availability and open-ticket capacity; manual assignment is supported with `mode: manual` and `agentId`.
- `GET|POST|PATCH /api/v1/admin/support/canned-replies`: manage canned replies (support staff only).
- `GET /api/v1/admin/support/report`: 30-day ticket, overdue, response-time, agent and satisfaction aggregates.
- `POST /api/v1/support/tickets/:id/feedback`: customer rating 1–5 after ticket closure.
- `POST /api/v1/support/tickets/:id/attachments`: authenticated upload, max 5 MiB; PNG, JPEG, PDF and TXT only. Files are stored outside `public` with random storage keys and restrictive file permissions.
- `GET /api/v1/support/attachments/:attachmentId`: authenticated download; customers can only access public attachments on their own tickets.
- `GET /api/v1/support/knowledge-search?q=...&locale=fa|en`: ranked search over the existing knowledge base.

### SLA worker
Run `npm run worker:support-sla` periodically (for example every 5 minutes using Windows Task Scheduler). It creates idempotent events for deadlines approaching within 30 minutes and breached deadlines. It does not send email/SMS or automatically close tickets.

### Agent setup
Support users need a row in `support_agent_profiles`. Example:

```sql
INSERT INTO support_agent_profiles(user_id, skills, max_open_tickets, is_available)
SELECT id, ARRAY['technical','domains'], 15, TRUE
FROM users WHERE email = 'agent@example.com'
ON CONFLICT(user_id) DO UPDATE SET skills=EXCLUDED.skills,
  max_open_tickets=EXCLUDED.max_open_tickets, is_available=TRUE;
```

### Security notes
- All management APIs enforce `tickets.manage`.
- Uploads are not publicly served; set `PRIVATE_UPLOAD_DIR` to a persistent private directory with backups and restricted OS access.
- Reverse proxy request limits should also cap uploads at 5 MiB.
- The built-in knowledge search ranks the existing curated article set; it is not vector/LLM semantic search.
- SLA events are persisted for a future notification dispatcher; email, SMS and push delivery are not claimed in this phase.
