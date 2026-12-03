# AshkanHost — Phase 24

## Domain & DNS Management

Phase 24 turns the domain area from a visual demo into a PostgreSQL-backed customer domain control center.

### Added
- Customer-owned `domains` records with expiry, registrar, auto-renew and transfer-lock state.
- `dns_records` for A, AAAA, CNAME, MX, TXT, SRV and NS records.
- Domain ↔ hosting service relationship with ownership checks.
- Domain audit timeline in `domain_events`.
- Customer domain detail API: `GET/POST /api/v1/customer/domains/:domain`.
- Server actions for adding/deleting DNS records, settings, and hosting connection.
- Premium DNS control center with KPIs, DNS zone, settings, nameservers and activity timeline.
- Empty states instead of fabricated domain data when the authenticated customer has no records.
- Persian RTL and English LTR retained.
- Global SiteFooter retained through the locale layout.

## Migration

Run:

```bash
npm run db:migrate
```

Migration: `database/migrations/006_domains_dns_management.sql`

## Provider note

The database and UI now model the domain lifecycle cleanly. Real registrar/authoritative DNS provider calls are intentionally not faked in this phase. Provider adapters can be attached in a later phase after provider credentials and API contracts are configured.
