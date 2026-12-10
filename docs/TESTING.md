# Testing

## Automated
| Suite | Command | Needs MongoDB |
|---|---|---|
| Server unit + no-DB API tests (`tests/unit`) | `npm --prefix server test` | No |
| Server integration (`tests/integration`: auth, services, incidents, metrics) | `npm --prefix server test` | Yes (memory-server download, or `TEST_MONGO_URI`) |
| Client (Vitest + RTL) | `npm --prefix client test` | No |

Covered: auth flow and cookie flags, weak-password/duplicate-email/injection cases, role permissions, service CRUD + filters + pagination, incident lifecycle and transition rules, service-status sync, uptime overlap merging, MTTR, dashboard aggregation, form validation, protected-route redirect, list loading/empty/error states.

## Manual checklist
1. Register first user → role is `admin`; register second → `member`.
2. Create services (same name in two environments works; duplicate in one → error).
3. Open SEV1 incident → service becomes `outage`; open SEV3 on another → `degraded`.
4. Post update with status change (UI only offers valid next statuses).
5. Resolve → service returns to `operational` only when no other open incident remains.
6. Reopen a resolved incident; confirm `resolvedAt` clears.
7. Member cannot delete a service (button hidden, API returns 403).
8. Filters/search/pagination on both lists; reload keeps incident filters (URL state).
9. Stop the API → pages show error state with working Retry.
10. Dashboard numbers match the incidents you created.

## Test status when this project was packaged
Client 12/12 and server no-DB 22/22 passed, lint clean, production build succeeds. The DB-backed integration tests were written but **could not be executed in the packaging environment** (MongoDB binary download was blocked). Run them locally and fix anything they surface before submitting.
