# Phase 50 — Developer API & API Keys

AshkanHost now provides customer-managed API keys with least-privilege scopes and a provider-neutral developer access foundation.

## Features
- API key creation, listing and revocation.
- SHA-256 hash storage; plaintext secret is never persisted.
- Secret shown once after creation.
- `read` and `write` scopes; new keys default to `read`.
- Optional expiration and automatic expiry on use.
- API key usage events with request metadata.
- Bearer authentication helper for future API resources.
- Developer verification endpoint: `GET /api/v1/developer/me`.
- Customer developer page: `/fa/developer`, `/en/developer`.

## Environment
No new environment variables are required.

## Migration
`database/migrations/028_api_keys_developer_access.sql`

Run:
```bash
npm run db:migrate
```
