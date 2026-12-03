# AshkanHost — Phase 25: Domain Provider & DNS Intelligence

## Delivered
- Provider-neutral `DomainRegistrarAdapter` contract for availability, registration, renewal, transfer and nameserver updates.
- Generic REST adapter configurable through `DOMAIN_REGISTRAR_NAME`, `DOMAIN_REGISTRAR_API_URL` and `DOMAIN_REGISTRAR_API_KEY`.
- Customer-scoped provider capability endpoint: `GET /api/v1/customer/domains/:domain/provider`.
- Live DNS inspection for A, AAAA, CNAME, MX, NS and TXT records using the host DNS resolver.
- RDAP lookup through the public RDAP bootstrap service (`rdap.org`) for registration status, registrar, events and nameservers.
- Customer-owned check endpoint: `POST /api/v1/customer/domains/:domain/checks` with `{ "type": "dns" | "rdap" }`.
- Persistent health history in `domain_health_checks` and domain audit events.
- Premium bilingual domain health panel in the domain control center.

## Migration
Run `npm run db:migrate` to apply `007_domain_provider_engine.sql`.

## Registrar integration contract
The generic adapter expects these paths on the configured provider API:
- `GET /domains/availability?domain=...`
- `POST /domains/register` with `{ domain, years, contact }`
- `POST /domains/renew` with `{ domain, years }`
- `POST /domains/transfer` with `{ domain, authCode }`
- `PUT /domains/nameservers` with `{ domain, nameservers }`

This is an adapter contract, not a claim that a specific registrar has been connected. Map the selected registrar's API to this contract and test in its sandbox before enabling production transactions. No registration, renewal or transfer transaction is exposed to customers in this phase.

## Important behavior
- RDAP `found: false` means no RDAP object was returned; it is not a guaranteed registrar-level availability result.
- DNS checks are observations from the server's configured resolver, not global propagation consensus.
- Provider credentials are server-side only and must never be prefixed with `NEXT_PUBLIC_`.
- The UI displays returned evidence and does not invent DNS or registrar status.

## Verification
Install dependencies with `npm install`, configure `DATABASE_URL`, apply migrations, then run `npm run typecheck`, `npm run lint` and `npm run build`. Live DNS/RDAP checks require outbound network access from the server.
