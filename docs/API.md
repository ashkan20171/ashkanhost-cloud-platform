# AshkanHost API v1

All endpoints return a consistent JSON envelope:

- Success: `{ "success": true, "data": ..., "meta": { "requestId": "...", "timestamp": "..." } }`
- Error: `{ "success": false, "error": { "code": "...", "message": "..." }, "meta": ... }`

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/catalog` | List hosting plans |
| GET | `/api/v1/dashboard` | Dashboard metrics and recent tickets |
| GET | `/api/v1/support/tickets` | List demo support tickets |
| POST | `/api/v1/support/tickets` | Create a support ticket |
| GET | `/api/health` | Application health |

Example ticket request:

```json
{
  "subject": "مشکل اتصال دامنه",
  "department": "technical",
  "priority": "normal"
}
```

## Important implementation boundary

The current route handlers use an in-memory demo repository so the API can be exercised without external services. It is not durable and is not suitable for production. The PostgreSQL baseline is in `database/migrations/001_initial_schema.sql`. The next integration task is to implement PostgreSQL repositories, authenticated ownership checks, rate limiting, and transactional writes before production use.
