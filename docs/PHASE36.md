# Phase 36 — Security & Compliance Center

AshkanHost now includes a security center with session management, security event auditing and TOTP-based two-factor authentication.

## Included
- Persistent JWT sessions with JTI records in PostgreSQL.
- Session revocation and last-seen tracking.
- Login success/failure and 2FA failure events.
- TOTP enrollment and verification.
- Eight recovery codes generated after successful 2FA enrollment.
- Account security page at `/{locale}/security`.
- Security APIs for sessions, events and 2FA.
- No secrets are stored in the browser beyond the temporary enrollment response; provider secrets remain outside the database.

## Migration
`database/migrations/018_security_compliance.sql`

## Notes
This phase provides the security foundation. It does not claim compliance certification, biometric authentication, external SIEM integration, or device fingerprinting.
