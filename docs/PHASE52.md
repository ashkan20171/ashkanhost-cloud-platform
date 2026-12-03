# AshkanHost Phase 52 — Developer API Portal & OpenAPI

Phase 52 adds a formal developer-facing API documentation layer on top of the Phase 50-51 API key and rate-limit foundations.

## Features
- OpenAPI 3.0.3 JSON endpoint at `/api/openapi`.
- Developer API documentation and endpoint catalog.
- Quick API Explorer for `GET /api/v1/developer/me`.
- cURL example generation using the current origin.
- Rate-limit response documentation.
- Direct links from the Developer Center to documentation and OpenAPI JSON.
- No API secret persistence in the documentation UI.

## Main pages
- `/fa/developer/api-docs`
- `/en/developer/api-docs`
- `/api/openapi`

## Security
The API Explorer sends the entered Bearer token only with the request to the selected endpoint. It is not written to local storage, cookies, or the database by this UI.

## Notes
The OpenAPI document describes the currently supported developer/customer API surface. It does not claim that undocumented endpoints are public or stable.
