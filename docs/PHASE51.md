# AshkanHost Phase 51 — API Rate Limiting & Usage Analytics

Phase 51 adds a provider-neutral API rate-limit foundation and developer usage analytics on top of the Phase 50 API key platform.

## Features
- Fixed one-hour request windows per API key.
- Configurable `API_RATE_LIMIT_PER_HOUR` (default 1000).
- Standard `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` response headers.
- HTTP 429 response when a key exceeds its hourly allowance.
- API usage event logging with method, path, status, duration and IP.
- Authenticated developer usage summary for the current user.

## Migration
`database/migrations/029_api_rate_limiting_usage.sql`

Run:
```bash
npm run db:migrate
```

## Configuration
```env
API_RATE_LIMIT_PER_HOUR=1000
```

## Usage endpoint
`GET /api/v1/developer/usage` uses the authenticated web session and returns aggregate usage for the current account.

## API key endpoint
`GET /api/v1/developer/me` now enforces the hourly API-key rate limit and emits rate-limit headers.
