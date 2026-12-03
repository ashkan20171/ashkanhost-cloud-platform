# AshkanHost — Phase 54

## OAuth Token Lifecycle & Security

Phase 54 extends the Developer OAuth foundation with:

- Refresh Token issuance and rotation
- 30-day refresh token lifetime
- Access Token 1-hour lifetime
- Refresh token reuse prevention through rotation/revocation
- OAuth token revocation endpoint
- OAuth token introspection endpoint
- Consent persistence per user/application
- OAuth token security event audit trail
- Developer Token Lifecycle dashboard
- API endpoints remain provider-neutral and store token hashes only

### Endpoints

- `POST /api/oauth/token`
  - `authorization_code`
  - `refresh_token`
- `POST /api/oauth/revoke`
- `POST /api/oauth/introspect`
- `GET /api/v1/developer/token-events`
- `/[locale]/developer/tokens`

### Database

Migration: `031_oauth_token_lifecycle.sql`

Tables:

- `oauth_refresh_tokens`
- `oauth_consents`
- `oauth_token_events`

No raw access or refresh token is persisted in PostgreSQL.
