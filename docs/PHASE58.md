# Phase 58 — OAuth App Lifecycle & Secret Rotation

Phase 58 adds a secure developer application lifecycle center.

## Features
- Edit OAuth application name and HTTPS redirect URI.
- Manage allowed OAuth scopes.
- Enable/disable applications.
- Rotate Client Secret with one-time display.
- Secret rotation revokes active access and refresh tokens for the application.
- OAuth application lifecycle audit events.
- Migration `034_oauth_app_lifecycle.sql`.
- Developer UI upgraded at `/fa/developer/apps` and `/en/developer/apps`.

## Security
Client secrets remain hashed at rest. The newly generated secret is returned only in the rotation response and should be stored securely by the developer.
