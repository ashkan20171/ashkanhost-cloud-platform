# Phase 31 — Real-time Communication & AI Intelligence

## Delivered
- Replaced five-second browser polling in the customer chat UI with authenticated Server-Sent Events (SSE), polling the database server-side every two seconds and streaming new messages to connected clients.
- Added typing/presence heartbeat records with session ownership checks and staff permission checks.
- Added typing indicator to the chat UI.
- Added optional OpenAI-compatible Chat Completions adapter. Configure `AI_CHAT_COMPLETIONS_URL`, `AI_API_KEY`, and `AI_MODEL`; secrets remain server-side. Requests have a 12-second timeout and deterministic rule-based fallback.
- Added support text classification and staff-only ticket triage API. Triage stores topic and confidence-like priority score, and returns a suggested priority for human review; it does not change ticket priority automatically.
- Added AI triage action to the admin support queue.
- Added interaction audit table without storing raw prompt or response content.
- Preserved customer ownership and `tickets.manage` authorization.

## Migration
`npm run db:migrate` applies `013_realtime_ai_intelligence.sql`.

## API
- `GET /api/v1/support/chat/stream?sessionId=<uuid>` — authenticated SSE stream for a chat session.
- `POST /api/v1/support/chat/presence` — update typing/online heartbeat.
- `POST /api/v1/support/assistant` — optional external AI with safe rule fallback.
- `POST /api/v1/support/triage` — staff-only ticket classification.

## Operational notes
- Transport is Server-Sent Events (one-way server-to-client), not WebSocket. Message sending remains HTTP POST.
- For multi-instance deployments, SSE works because each instance polls the shared PostgreSQL database; tune connection limits and reverse-proxy buffering/timeouts.
- AI provider must implement an OpenAI-compatible `/chat/completions` request/response contract. No vendor-specific behavior is assumed.
- AI output is advisory only. It does not access account data, perform billing actions, or automatically alter ticket priority.
- Set a restrictive provider key, TLS endpoint, usage limits, and data-processing policy before enabling external AI in production.
