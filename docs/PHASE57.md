# AshkanHost — Phase 57

## OAuth Consent & Authorization Approval

Phase 57 turns the OAuth authorization endpoint into an explicit user-consent flow. A valid session is required, requested scopes are validated against the developer application, and an authorization code is issued only after an explicit approval decision.

### Added
- `src/app/[locale]/oauth/authorize/page.tsx`
- `src/app/api/oauth/authorize/decision/route.ts`
- `src/app/api/v1/developer/apps/public/route.ts`

### Updated
- `src/app/api/oauth/authorize/route.ts`
- `package.json` → `0.57.0`
- `README.md`

### Security behavior
- Developer application must be enabled.
- Redirect URI must exactly match a registered URI.
- Requested scopes must be allowed by the application.
- S256 PKCE remains mandatory for apps configured with `pkce_required`.
- Existing consent is reused only when it is active and covers every requested scope.
- Missing or insufficient consent opens the approval UI instead of issuing a code immediately.
- Approve/deny decisions are recorded in `oauth_token_events`.
- Authorization codes remain short-lived (5 minutes).

### Verification
- Package JSON parsed successfully.
- JavaScript migration script syntax checked.
- ZIP integrity verified with `unzip -t`.
- Full Next.js build/typecheck was not run because dependencies are not installed in the extracted environment.
