# Phase 30 — Live Chat & AI Support Assist

## Delivered
- Authenticated customer live-chat sessions and messages stored in PostgreSQL.
- Staff access is controlled by the existing `tickets.manage` permission.
- Customer ownership is enforced for session reads and writes.
- Customer-facing support chat polls the API every five seconds; this is near-real-time polling, not a WebSocket transport.
- A deterministic support-assistant endpoint provides initial guidance for hosting, billing, and DNS topics. It does not claim to be an LLM or to inspect account state.
- Persian/English labels and RTL/LTR layout are supported by the existing locale route.

## Migration
Run `npm run db:migrate` to apply `012_live_chat_ai_assist.sql`.

## API
- `GET /api/v1/support/chat/messages`: latest active session and messages for the customer; staff can inspect the active queue's latest session.
- `POST /api/v1/support/chat/messages`: send a customer or staff message. Staff access requires `tickets.manage`.
- `POST /api/v1/support/assistant`: return a rule-based initial suggestion for the supplied question.

## Operational notes
- This phase uses five-second polling, not WebSockets or push notifications.
- The assistant is rule-based and must not be presented as a human or as an LLM.
- File upload, message attachments, agent queue assignment UI, and external AI provider integration remain future work.
- Ensure `AUTH_SECRET` and `DATABASE_URL` are configured before running.
