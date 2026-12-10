# Testing

## Automated suites

| Suite | Command | Needs MongoDB |
|---|---|---|
| Server unit, no-DB API and integration tests | `npm --prefix server test` | No external MongoDB required; integration tests use MongoDB Memory Server by default |
| Client unit and component tests (Vitest + React Testing Library) | `npm --prefix client test` | No |
| Lint | `npm --prefix server run lint` | No |
| Production build | `npm run build` | No |

**What is covered:** Authentication and cookie flags; weak-password, duplicate-email and NoSQL-injection cases; role permissions; service CRUD, filters and pagination; incident lifecycle and transition rules; service-status synchronisation; uptime overlap merging and MTTR; dashboard aggregation; form validation; protected-route redirects; list loading, empty and error states; status-banner logic, debounce, page titles and modal behaviour.

**Test database safety:** By default, integration tests use MongoDB Memory Server. If `TEST_MONGO_URI` is supplied, the helper selects a separate database named `pulseboard_test_<pid>` using Mongoose's `dbName` option and drops that test database after execution. Never point `TEST_MONGO_URI` at a database containing data you need to preserve.

## Verification record

Verified locally during final submission preparation:

| Check | Result |
|---|---|
| Server tests (6 suites) | **46 / 46 passed** |
| Client tests (3 test files) | **17 / 17 passed** |
| Total automated tests | **63 / 63 passed** |
| Server lint (ESLint) | Clean |
| Client production build | Successful |
| GitHub Actions | Successful — workflow run #4 |
| Docker image build | Successful |
| Docker Compose runtime | Successful — client, server and MongoDB containers running; MongoDB healthy |
| Frontend HTTP check | `http://localhost:8080` returned **200 OK** |
| Backend health through Nginx | `/api/v1/health` returned **200 OK** |
| Browser verification | Login page, registration/login flow and dashboard opened successfully |

The Jest run displayed a force-exit cleanup warning after the successful test summary. It did not cause test failures.

## Docker runtime verification

The Docker Compose deployment was built and started successfully using:

```bash
docker compose build
docker compose up -d
docker compose ps
```

The deployment includes the React frontend served by Nginx, the Express API and MongoDB. MongoDB's container health check passed, and the frontend and API were reachable through the published frontend port.

The following checks succeeded:

```powershell
Invoke-WebRequest http://localhost:8080 -UseBasicParsing |
  Select-Object StatusCode, StatusDescription

Invoke-WebRequest http://localhost:8080/api/v1/health -UseBasicParsing |
  Select-Object StatusCode, Content
```

Both returned HTTP 200. The login and dashboard workflows were also checked in the browser.

## Manual checklist

1. Register the first user — role is `admin`; register a second — role is `member`.
2. Create services (the same name in two environments works; a duplicate in one environment is rejected).
3. Open a SEV1 incident — service becomes `outage` and the dashboard banner reports an outage; open a SEV3 on another service — `degraded`.
4. Post an update with a status change (the UI offers only valid next statuses).
5. Change the severity from the incident page; the service status re-syncs.
6. Resolve — the service returns to `operational` only when no other open incident remains.
7. Reopen a resolved incident ("Reopen incident" needs a chosen status); `resolvedAt` clears.
8. As a member: Delete is hidden and the API returns 403; editing someone else's service returns 403.
9. Filters, search and pagination on both lists; reloading keeps the incident filters (URL state).
10. Stop the API — pages show the error state, and Retry works once it is back.
11. Dashboard numbers (open incidents, MTTR, uptime) match the incidents you created.
12. Resize to phone width: no horizontal scrolling, navigation wraps under the logo.
