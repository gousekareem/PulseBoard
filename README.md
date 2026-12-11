# ◉ PulseBoard

[![CI](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml/badge.svg)](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=node.js&logoColor=white)
![Stack](https://img.shields.io/badge/stack-MongoDB%20%C2%B7%20Express%20%C2%B7%20React%20%C2%B7%20Node-4f46e5)

**A service health and incident tracker for small engineering teams, built with the MERN stack.**

Teams often track outages in chat threads and spreadsheets. PulseBoard keeps it in one place: register the services you run, open incidents against them, post timeline updates, resolve them, and watch uptime and MTTR (mean time to resolve) on a dashboard. Built for the Frigga Cloud technical assessment.

## Screenshots

_Captured from the running app with the demo seed data._

| Dashboard                                    | Incidents                                    |
| -------------------------------------------- | -------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Incidents](docs/screenshots/incidents.png) |

| Services                                     | Sign in                                |
| -------------------------------------------- | -------------------------------------- |
| ![Services](docs/screenshots/services.png)   | ![Sign in](docs/screenshots/login.png) |

Also: [registration screen](docs/screenshots/signup.png).

## Quick start

Requires **Node.js 20.19+** (22 LTS recommended) and a MongoDB database (local, Docker or [Atlas](https://www.mongodb.com/atlas)).

```bash
git clone https://github.com/gousekareem/PulseBoard.git && cd PulseBoard
npm run install:all
cp server/.env.example server/.env      # Windows PowerShell: Copy-Item server/.env.example server/.env
# edit server/.env: set MONGO_URI and a long random JWT_SECRET
npm run seed                            # optional demo data (wipes the target database!)
npm run dev:server                      # terminal 1 -> http://localhost:5000  (Swagger: /api/docs)
npm run dev:client                      # terminal 2 -> http://localhost:5173
```

Demo login after seeding: `admin@pulseboard.dev` / `Admin1234`. Without seeding, register in the UI: the first account becomes admin.

## Features

- **Dashboard:** headline status banner, open incidents by severity, incidents-per-day trend, MTTR, per-service uptime %.
- **Services:** create, edit, delete and list services per environment (production / staging / development). Owners and admins edit; only admins delete; unique `{name, environment}`.
- **Incidents:** severity SEV1-SEV3, lifecycle `open -> investigating -> identified -> resolved` (resolved incidents can be reopened), assignee, editable severity, append-only timeline.
- **Derived service health:** a service's status follows its open incidents (any SEV1 -> `outage`, otherwise any open incident -> `degraded`, otherwise `operational`), and services can be put into `maintenance`.
- **Auth and roles:** register / login / logout, JWT in an httpOnly cookie, bcrypt. First account is `admin`, later ones are `member`.
- **Search, filters, pagination** on services and incidents; incident filters live in the URL; search inputs are debounced.
- **UX:** loading skeletons, empty and error states with retry, toasts, confirm dialogs, modals that close with Escape, a top-level error boundary, per-page titles, responsive layout (checked down to 390 px width).

## Tech stack

| Layer     | Tools                                                                                              |
| --------- | -------------------------------------------------------------------------------------------------- |
| Frontend  | React 19, Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS v4, Recharts, Axios |
| Backend   | Node.js, Express 5, Mongoose, Zod, JWT, bcryptjs, helmet, cors, express-rate-limit, pino, Swagger UI |
| Database  | MongoDB                                                                                            |
| Testing   | Jest + Supertest (API), Vitest + React Testing Library (UI)                                        |
| Tooling   | ESLint (server and client), Prettier, Docker Compose, GitHub Actions, Dependabot                   |

## Architecture

```text
React SPA (Vite) --/api/v1 JSON--> Express API --Mongoose--> MongoDB
 pages · hooks · api client         route -> validator (Zod) -> controller -> service -> model
```

```text
server/src    config · models · validators · middleware · routes · controllers · services · utils · docs
server/tests  unit (no database) · integration (needs MongoDB)
client/src    api · components · context · hooks · pages · schemas · utils · test
docs/         TESTING.md · CODE0_LOG.md · screenshots/
```

### Incident lifecycle

```mermaid
stateDiagram-v2
    [*] --> open
    open --> investigating
    open --> identified
    open --> resolved
    investigating --> open
    investigating --> identified
    investigating --> resolved
    identified --> investigating
    identified --> resolved
    resolved --> investigating : reopen
```

### How service health is derived

```mermaid
flowchart TD
    A[Incident created, edited, resolved or reopened,<br/>or the service is edited] --> B{Service in maintenance?}
    B -- yes --> C[Status left unchanged]
    B -- no --> D{Any open SEV1?}
    D -- yes --> E[outage]
    D -- no --> F{Any open incident?}
    F -- yes --> G[degraded]
    F -- no --> H[operational]
```

### Engineering notes and trade-offs

- **Layering:** controllers only handle HTTP; business rules (transition table, status derivation, uptime and MTTR maths) live in `services/` as small pure functions so they are unit-tested without HTTP or a database.
- **Validation:** every body, query and param goes through Zod before reaching a controller; one error handler returns `{ success, message, errors[] }` for every failure.
- **Embedded timeline:** updates live inside the incident document. They are always read with the incident, are append-only and bounded in practice; at very high volume they would move to their own collection.
- **Derived, not stored, health:** service status is recomputed from open incidents on every change instead of being edited by hand, so it cannot silently drift. The API only lets you set `operational` or `maintenance`.
- **Uptime definition:** the incident intervals of a service are clamped to the window, merged (overlaps are not double counted) and divided by the window. The window starts at the service's creation date for services younger than the window. Every open incident counts as downtime regardless of severity, so treat the figure as "incident-free time" rather than a measured availability SLA.
- **MTTR definition:** mean of `resolvedAt - startedAt` over incidents resolved in the window; a reopened incident keeps its original `startedAt`.
- **Cookies, not localStorage:** the token is in an httpOnly, SameSite=Lax cookie (`Secure` in production), so scripts cannot read it. The cookie lifetime always equals the token lifetime.
- **With more time:** active health probes, real-time updates, per-team tenancy with invite-only registration, token revocation, and a separate timeline collection.

## Configuration

`server/.env` (see `server/.env.example`):

| Variable         | Purpose                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `MONGO_URI`      | MongoDB connection string                                                                |
| `JWT_SECRET`     | Long random secret. Placeholder values are rejected when `NODE_ENV=production`           |
| `JWT_EXPIRES_IN` | Token (and cookie) lifetime, default `7d`                                                |
| `PORT`           | API port, default `5000`                                                                 |
| `CLIENT_ORIGIN`  | Allowed CORS origin, default `http://localhost:5173`                                     |
| `TRUST_PROXY`    | Number of reverse proxies in front of the API (default `1` in production, else `0`)     |
| `COOKIE_SECURE`  | Override the `Secure` cookie flag (needed to run the production build over plain HTTP)   |

Generate a secret: `openssl rand -hex 32` (macOS/Linux/Git Bash) or, in PowerShell, `-join ((48..57)+(97..122) | Get-Random -Count 48 | % {[char]$_})`.

> **Seed warning:** `npm run seed` deletes all users, services and incidents in the database it points at (and refuses to run when `NODE_ENV=production`). Use a disposable database.

## Docker

Runs MongoDB, the API and the UI (nginx serving the React build and proxying `/api/` to the API).

```bash
# 1. create a .env file next to docker-compose.yml with a real secret (placeholders are rejected):
#    JWT_SECRET=<output of the generator above>
docker compose up --build        # UI: http://localhost:8080
docker compose down              # stop
```

The compose file sets `TRUST_PROXY=1` and `COOKIE_SECURE=false` because the stack is served over plain `http://localhost`; set `COOKIE_SECURE=true` behind HTTPS. MongoDB is not published to the host. The verification record is in [`docs/TESTING.md`](docs/TESTING.md).

## Testing

```bash
npm test                    # server + client
npm run lint                # ESLint (server and client)
npm run format:check        # Prettier
npm run build               # client production build
```

- Server tests that need no database (validation, auth gate, security headers, error shapes, uptime/MTTR/status maths, environment guards) always run.
- The **integration** suites (`auth`, `services`, `incidents`, `metrics`) need MongoDB. By default they use `mongodb-memory-server`, which downloads a mongod binary on first run. To use your own instance set `TEST_MONGO_URI`; the tests then run in a throw-away database `pulseboard_test_<pid>` (selected with `dbName`, so Atlas URIs with query strings work) and drop it afterwards.

  ```powershell
  $env:TEST_MONGO_URI="mongodb://127.0.0.1:27017"; npm --prefix server test     # Windows PowerShell
  ```

  ```bash
  TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test            # macOS / Linux
  ```

- CI (`.github/workflows/ci.yml`) runs the format check, server lint + tests against a MongoDB service container, and client lint + tests + build on every push.

Test scope, the manual checklist and the verification record are in [`docs/TESTING.md`](docs/TESTING.md).

## API

Interactive docs at `/api/docs`. Base path `/api/v1`.

| Resource                       | Description                                                    |
| ------------------------------ | -------------------------------------------------------------- |
| `/auth/register`, `/login`, `/logout`, `/me` | Authentication                                   |
| `/users`                       | Name/email/role list (for assignee pickers)                    |
| `/services`                    | List, create, read, update, delete (admin) services            |
| `/incidents`                   | List (filters, search, pagination), create, read, edit         |
| `/incidents/:id/updates`       | Post a timeline update, optionally changing status             |
| `/incidents/:id/resolve`       | Resolve an incident                                            |
| `/metrics/overview`            | Dashboard data                                                 |
| `/metrics/services/:id/uptime` | Uptime for one service                                         |
| `/health`, `/ready`            | Liveness; readiness (503 while MongoDB is disconnected)        |

Status codes: 200 OK, 201 created, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 429 rate limited.

## Security

- bcrypt (cost 12); equal-time login path for unknown emails; passwords limited to 72 characters (bcrypt's limit)
- JWT in an httpOnly, SameSite=Lax cookie (`Secure` in production); cookie lifetime tied to the token
- Zod validation on all input; `$`/`.` operator keys stripped from bodies, params and queries; 50 KB body limit
- helmet security headers on API responses; CORS restricted to the configured origin
- rate limiting: 30 requests per 15 minutes per IP on login/register, 300 per minute on the API
- role and ownership checks; generic login error message; no stack traces in production responses
- secrets come from environment variables; `.env` is git-ignored; placeholder JWT secrets are rejected in production
- `npm audit` reports 0 known vulnerabilities in production dependencies at the time of packaging

## Known limitations

- **Open registration and flat permissions:** anyone who can reach the app can register as a `member`, and any signed-in member can edit, reopen or resolve any incident. Only service deletion is admin-only, and service edits need ownership or admin.
- **Uptime is incident-based:** it is derived from recorded incidents (not active probes), and every open incident counts as downtime whatever its severity.
- **No token revocation:** logout clears the cookie, but a copied token stays valid until it expires.
- **Race conditions:** there are no transactions. Two simultaneous first registrations could both become admin, and two simultaneous resolves could both pass the "already resolved" check.
- Deleting a service also deletes its resolved incident history.
- The dashboard polls every 30 s (no real-time push); no email or Slack notifications.
- Single tenant; no password reset and no user-management screen.
- Incident timelines are embedded in the incident document.
- The nginx container serves the SPA without security headers (helmet protects the API only).

## AI development experience (Code0)

I used the **Code0 VS Code extension** (configured with OpenRouter) as a code-analysis assistant. Other AI assistants were also used for planning, scaffolding, review and documentation; this section covers only the activities carried out with Code0. Each suggestion was checked against the actual source before it was accepted.

1. **Understanding the incident lifecycle:** had Code0 explain `incidentService.js` (transitions, validation, error paths, how open incidents drive service status); I then read the transition table and sync logic myself to confirm it.
2. **Finding a test-coverage gap:** Code0 reviewed the incident integration tests and flagged untested service-status recalculation (SEV1 resolved while a SEV3 stays open). I fixed the syntax of its suggested test, ran it, and added it as a regression test.
3. **Spotting a low-risk refactor:** Code0 found the duplicated lookup-and-404 code in `update()`, `addUpdate()` and `resolve()` and proposed a `findIncidentOrThrow(id)` helper (correctly leaving `getById()` alone). I applied it and re-ran the tests and lint.

Prompts, outputs, what I verified and what I changed are in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md).

## Documentation

| Document                                 | Description                                                  |
| ---------------------------------------- | ------------------------------------------------------------ |
| [`docs/TESTING.md`](docs/TESTING.md)     | Test scope, verification record and manual checklist         |
| [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) | Code0 activity log                                           |
| `/api/docs`                              | Swagger UI served by the API                                 |
