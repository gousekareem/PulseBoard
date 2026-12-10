# ◉ PulseBoard

A service health and incident tracker for small engineering teams. Register services, open incidents, post timeline updates, resolve them, and see uptime and MTTR (mean time to resolve) on a dashboard. Built with the MERN stack for the Frigga Cloud technical assessment.

**Problem it solves:** teams track outages in chats and spreadsheets. PulseBoard keeps services, incident history and reliability metrics in one place.

## Features
- **Auth:** register / login / logout, JWT in an httpOnly cookie, bcrypt hashing. The first account becomes `admin`; later ones are `member`.
- **Services:** CRUD with environment (production/staging/development) and status. Owners or admins edit; only admins delete (blocked while incidents are open).
- **Incidents:** severity SEV1–SEV3, lifecycle `open → investigating → identified → resolved` (resolved can be reopened), assignee, append-only timeline.
- **Automatic service status:** opening an incident degrades the service (SEV1 → outage); resolving the last open one restores `operational`.
- **Dashboard:** open incidents by severity, incidents-per-day trend, MTTR, per-service uptime % (overlapping incidents are merged, not double counted).
- **Search / filter / pagination** on services and incidents (incident filters live in the URL).
- **UX:** loading skeletons, empty and error states with retry, toasts, confirm dialogs, responsive layout.

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS v4, Recharts, Axios |
| Backend | Node.js, Express 5, Mongoose, Zod, JWT, bcryptjs, helmet, cors, express-rate-limit, pino, Swagger UI |
| Database | MongoDB |
| Testing | Jest + Supertest (API), Vitest + React Testing Library (UI) |
| Tooling | ESLint, Docker Compose, GitHub Actions |

## Architecture
```
React SPA (Vite) ──/api/v1 JSON──▶ Express API ──Mongoose──▶ MongoDB
 pages · hooks · api client         route → validator (Zod) → controller → service → model
```
```
server/src  config · models · validators · middleware · routes · controllers · services · utils · docs
client/src  api · components · context · pages · schemas · utils · test
```
Controllers only handle HTTP; business rules (status transitions, service-status sync, uptime maths) live in `services/` so they are unit-testable. A central error handler returns `{ success, message, errors[] }` for every failure.

**Data model:** `User`, `Service` (unique `{name, environment}`), `Incident` (embedded `timeline[]`; indexes on `{status, severity, createdAt}`, `{service, createdAt}`, text on `title`).

## Setup
Requirements: Node 18+ (20 recommended) and MongoDB running locally (or use Docker below).

```bash
npm run install:all                 # installs server + client
cp server/.env.example server/.env  # optional for local dev; defaults work
npm run seed                        # optional demo data: admin@pulseboard.dev / Admin1234
```

## Run
```bash
npm run dev:server    # API on http://localhost:5000  (Swagger: /api/docs)
npm run dev:client    # UI  on http://localhost:5173  (proxies /api to :5000)
```

**Docker (MongoDB + API + UI):**
```bash
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
# UI: http://localhost:8080
```

## Tests
```bash
npm --prefix client test                                            # UI tests (no DB needed)
npm --prefix server test                                            # API tests
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test  # use your own mongod
```
Server integration tests use `mongodb-memory-server` (downloads a mongod binary on first run) or any MongoDB you point `TEST_MONGO_URI` at. Tests that need no database (validation, auth gate, security headers, uptime/MTTR maths) always run. See `docs/TESTING.md`.

## API
Interactive docs at `/api/docs`. Base path `/api/v1`: `auth/*`, `services`, `incidents` (+ `/updates`, `/resolve`), `metrics/overview`, `metrics/services/:id/uptime`, `health`.

## Security
bcrypt (cost 12), httpOnly + SameSite cookie, Zod validation on every input, NoSQL-operator stripping, helmet, CORS limited to the client origin, rate limiting (stricter on login/register), 50 KB body limit, role checks, generic login errors, no stack traces in production.

## Known limitations
- No real-time updates (dashboard polls every 30 s); no email/Slack notifications.
- Single tenant; any signed-in user can open incidents and post updates.
- Uptime is derived from recorded incidents, not active probing.
- Timeline is embedded in the incident (fine for typical sizes; would move to its own collection at very high volume).
- No password reset or user-management UI.

## AI development experience (Code0)
> **TODO before submitting – write this section yourself from real usage.** The assessment asks for 3–5 tasks where you used the Code0 VS Code extension, what it helped with, what you verified independently, and the outcome. Use `docs/CODE0_LOG.md` as a template and copy your entries here. Don't list tasks you did not actually do with Code0.
