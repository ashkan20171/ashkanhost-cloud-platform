# AshkanHost — Phase 53

## Developer Applications & OAuth 2.0 Foundation

Phase 53 adds developer application registration and a provider-owned OAuth 2.0 authorization-code foundation.

### Features
- Developer application registration
- Client ID and one-time Client Secret issuance
- HTTPS-only redirect URI validation
- OAuth authorization-code flow
- S256 PKCE support
- One-time authorization codes with 5-minute expiry
- Opaque bearer access tokens with hashed-at-rest storage
- One-hour access-token lifetime
- Scope validation (`read`, `write`)
- Application enable/disable state

### Routes
- `/fa/developer/apps`
- `/en/developer/apps`
- `GET/POST/PATCH /api/v1/developer/apps`
- `GET /api/oauth/authorize`
- `POST /api/oauth/token`

### Security notes
Client secrets and access tokens are never stored in plaintext. Authorization codes are single-use and short-lived. Redirect URIs must use HTTPS. PKCE uses S256 when supplied. This phase intentionally does not implement refresh tokens or third-party identity-provider login.
