# AshkanHost — Phase 56

## OAuth Connected Apps & Consent Center

- Customer-facing Connected Apps security center.
- List OAuth grants with scopes and grant dates.
- Revoke application consent and all active access/refresh tokens.
- Record revocation in the OAuth token event audit trail.
- Store consent review timestamp and IP metadata.

Routes:
- `/fa/settings/connected-apps`
- `/en/settings/connected-apps`
- `GET /api/v1/customer/oauth-consents`
- `POST /api/v1/customer/oauth-consents/revoke`

Migration: `033_oauth_consent_audit.sql`
Version: `0.56.0`
