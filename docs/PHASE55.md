# AshkanHost — Phase 55

## OAuth Security Hardening

Phase 55 hardens the OAuth foundation introduced in Phases 53–54:

- PKCE is required for authorization-code exchanges by default.
- OAuth client authentication supports HTTP Basic authentication in addition to form credentials.
- OAuth token endpoint has a database-backed per-client/IP minute rate limit.
- Refresh tokens receive a family identifier for rotation tracking.
- Reuse of a revoked refresh token is detected and the whole token family is revoked.
- OAuth security events record invalid-client attempts and refresh-token reuse detection.
- Customers can revoke an application's OAuth consent and all its active tokens.
- Raw OAuth secrets/tokens are still stored only as hashes.

### Endpoints

- `POST /api/oauth/token`
- `POST /api/oauth/consent/revoke`

### Database

Migration: `032_oauth_security_hardening.sql`

Tables/fields:

- `developer_apps.pkce_required`
- `oauth_refresh_tokens.family_id`
- `oauth_refresh_tokens.reused_at`
- `oauth_security_events`
- `oauth_endpoint_rate_limits`

### Security defaults

- PKCE: required
- PKCE method: S256
- Token endpoint rate limit: 60 requests/minute per client/IP bucket
- Refresh-token reuse: family revocation
