# Phase 19 — PostgreSQL and Authentication

## Included
- PostgreSQL connection pool for server-side code.
- Ordered, transactional migration runner (`npm run db:migrate`).
- Seeded application roles.
- Registration and login API endpoints with bcrypt password hashing (cost 12).
- Signed, seven-day, HTTP-only session cookie using HS256.
- Logout and current-session endpoints.
- Registration/login audit events.
- Login and registration UI now call the real API instead of showing demo success.
- Docker Compose includes PostgreSQL with a persistent named volume.

## Setup
1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to a PostgreSQL database and set `AUTH_SECRET` to a cryptographically random value of at least 32 characters.
3. Install dependencies: `npm install`.
4. Apply migrations: `npm run db:migrate`.
5. Start the app: `npm run dev`.

For Docker, set `POSTGRES_PASSWORD` and `AUTH_SECRET` in the shell/environment, then run `docker compose up --build -d`. Run migrations in the app container with `docker compose exec ashkanhost npm run db:migrate`.

## Endpoints
- `POST /api/v1/auth/register` — `{ "name", "email", "password" }`; creates customer accounts only.
- `POST /api/v1/auth/login` — `{ "email", "password" }`.
- `POST /api/v1/auth/logout` — clears the session cookie.
- `GET /api/v1/auth/me` — returns the current authenticated user.

## Security notes and remaining work
- Passwords are hashed with bcrypt; raw passwords are never stored.
- Session cookies are HTTP-only, SameSite=Lax and Secure in production.
- AUTH_SECRET must be unique and secret. Rotate it to invalidate all issued sessions.
- The session is a signed seven-day token; persistent server-side session revocation, refresh-token rotation, MFA, CSRF protection for cross-site deployments, robust distributed rate limiting, email verification and password reset are follow-up hardening tasks.
- No default administrator account is created. Create an admin only through a separately secured operational procedure; public registration always assigns the customer role.
- Run the migration runner against a disposable database first and back up production before applying migrations.
