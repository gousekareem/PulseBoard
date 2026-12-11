# Testing

## Automated suites

| Suite | Command | Needs external MongoDB |
|---|---|---|
| Server unit and no-DB API tests (`server/tests/unit`) | `npm --prefix server test` | No |
| Server integration (`server/tests/integration`: auth, services, incidents, metrics) | `npm --prefix server test` | No (uses MongoDB Memory Server by default) |
| Client unit, component and workflow tests (Vitest + React Testing Library) | `npm --prefix client test` | No |
| Lint (server and client) | `npm run lint` | No |
| Formatting (Prettier) | `npm run format:check` | No |
| Production build | `npm run build` | No |

Integration tests use `mongodb-memory-server` by default (downloads a mongod binary on first run). With `TEST_MONGO_URI` set, they run against your own MongoDB in a throw-away database named `pulseboard_test_<pid>` (selected via Mongoose's `dbName` option), which is dropped afterwards. Never point `TEST_MONGO_URI` at a database whose contents you need unless you are comfortable with that behaviour; your own database name is never used.

**What is covered**

- Auth: registration roles, cookie flags and lifetime, weak/duplicate/oversized passwords, NoSQL-operator injection, generic login errors, tampered tokens, logout.
- Services: CRUD, filters, pagination, regex-special search, ownership and admin permissions, duplicate `{name, environment}`, deletion rules and cascade, derived status (maintenance is preserved, leaving maintenance re-syncs, API rejects `outage`/`degraded`).
- Incidents: lifecycle and transition rules, reopen, timeline, referential checks, filters and search, service-status sync on create / resolve / severity edit, SEV1-resolved-while-SEV3-open regression.
- Metrics: overlap merging, uptime clamped to a service's age, MTTR, dashboard aggregation, trend fill; liveness and readiness probes.
- Environment guards: placeholder JWT secrets rejected in production, proxy/cookie defaults.
- Client: form validation, protected routes, list loading/empty/error states, incident workflows (post update, confirmed resolve, reopen needs a status, severity change), role-based buttons on the services page, debounced search, dashboard banner and stats, error boundary, hooks.

## Verification record

### Earlier full verification (author's machine, before the final quality update)

| Check | Result |
|---|---|
| Server tests (6 suites) | 46 / 46 passed |
| Client tests (3 files) | 17 / 17 passed |
| Server lint, client production build | Clean / successful |
| GitHub Actions | Successful (workflow run #4) |
| Docker image build and Compose runtime | Successful; MongoDB healthy |
| `http://localhost:8080`, `/api/v1/health` through nginx | HTTP 200 / HTTP 200 |
| Browser | Login, registration/login flow and dashboard opened |

The Jest run printed a force-exit warning after the passing summary (`--forceExit` is set in `server/package.json`); it did not affect results.

### Final update, checked in the packaging environment (no MongoDB available there)

| Check | Result |
|---|---|
| Server tests that need no database | 38 / 38 passed |
| Client tests | 27 / 27 passed |
| ESLint (server and client) | Clean |
| Prettier check | Clean |
| Client production build | Successful |
| `npm audit --omit=dev` (root, server, client) | 0 vulnerabilities |
| `docker-compose.yml` and workflow files | Valid YAML (syntax only) |
| Mutation checks (debounce removed; Delete shown to members) | Corresponding UI tests failed, as they should |
| Browser smoke test (Chromium, API mocked), 1440 px and 390 px | No console errors; 0 px horizontal overflow on all four pages |

**Not executed in the packaging environment:** the server integration suites (29 tests, counted statically), `docker compose up --build`, and the GitHub Actions run. Re-run them after the final update and record the outcome:

| Check | Result |
|---|---|
| `npm --prefix server test` (all suites, MongoDB present) | - |
| `docker compose up --build` and login in the browser | - |
| GitHub Actions run on the final commit | - |

### v3 verification on the user's Windows machine (11 December 2026)

| Check | Result |
|---|---|
| Server tests (`npm --prefix server test`) | 67 / 67 passed (7 suites); Jest printed a force-exit warning |
| Client tests | 27 / 27 passed (4 files) |
| ESLint (server and client) | Clean |
| Prettier check | Clean |
| Client production build | Successful; 844 modules transformed |
| Root dependency installation | Completed; 0 vulnerabilities reported |
| Docker Compose build | Successful |
| Docker containers | Client, server and MongoDB running; MongoDB healthy |
| `GET /api/v1/ready` through nginx | `success: true`, `status: ready` |
| `GET /api/v1/health` through nginx | `success: true`, `status: ok` |
| Frontend through nginx | HTTP 200 |
| Browser smoke test | Login and dashboard working |
| Manual workflow | Service creation, SEV1 incident creation, outage banner, incident update and timeline, incident resolution, and banner clearance all verified |

**Database note:** Docker verification used the local MongoDB 7 container and the `pulseboard` database. Atlas integration tests were not run.

## Manual checklist

1. Register the first user: role is `admin`; register a second: role is `member`.
2. Create services (same name in two environments works; a duplicate in one environment is rejected).
3. Open a SEV1 incident: the service becomes `outage` and the dashboard banner reports an outage. Open a SEV3 on another service: `degraded`.
4. Post an update with a status change (the UI offers only valid next statuses).
5. Change the severity on the incident page; the service status re-syncs.
6. Resolve: the service returns to `operational` only when no other open incident remains.
7. Reopen a resolved incident ("Reopen incident" needs a chosen status); `resolvedAt` clears.
8. As a member: Delete is hidden and the API returns 403; editing someone else's service returns 403.
9. Filters, search and pagination on both lists; reloading keeps the incident filters (URL state).
10. Stop the API: pages show the error state, and Retry works once it is back.
11. Dashboard numbers (open incidents, MTTR, uptime) match the incidents you created; a service younger than the window is measured over its own lifetime.
12. Resize to phone width: no horizontal scrolling, navigation wraps under the logo.
13. `GET /api/v1/ready` returns 200 with MongoDB up and 503 when it is unreachable.