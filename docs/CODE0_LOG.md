# Code0 usage log

**Tool:** Code0 VS Code extension (configured with OpenRouter).

Code0 was used for code explanation, test-gap analysis and refactoring recommendations. Suggestions were independently reviewed and verified before implementation.

---

## Activity 1 - Understanding the incident service

- **Task / prompt given to Code0:** Explain `server/src/services/incidentService.js`, including exported functions, incident lifecycle, allowed status transitions, validation, error handling, service status synchronisation, dependencies and potential edge cases.
- **What Code0 produced:** An explanation of the incident service's CRUD operations, status-transition rules, service-health synchronisation, validation checks and potential edge cases.
- **What I verified myself:** Reviewed the incident service implementation, transition table and service-synchronisation logic.
- **What I changed or rejected, and why:** No source changes were made for this explanation-only activity. Suggestions were treated as observations rather than automatically accepted as bugs.
- **Outcome:** Improved understanding of the incident service architecture, lifecycle, validation and how active incidents affect associated service health.

---

## Activity 2 - Identify missing incident edge-case tests

- **Task / prompt given to Code0:** Review `server/tests/integration/incidents.test.js`, identify missing edge-case tests, recommend the most valuable one and provide Jest/Supertest code. Do not modify files.
- **What Code0 produced:**
  - Identified missing coverage for service-status recalculation when incidents of different severities remain active.
  - Recommended testing the transition from `outage` to `degraded` when a SEV1 incident is resolved while a SEV3 incident remains open.
  - Identified additional coverage opportunities for severity edits, reopening resolved incidents and maintenance status.
- **What I verified myself:** Compared the suggestions against the existing integration tests and service-status synchronisation logic. Corrected the suggested test syntax and verified the expected HTTP response through execution.
- **What I changed or rejected, and why:** Added a regression test to `server/tests/integration/incidents.test.js`. It creates a SEV3 incident, creates a SEV1 incident, resolves the SEV1 incident and verifies that the service returns to `degraded` rather than `operational`.
- **Verification:** Backend test suite passed with **46 tests across 6 suites** at the time.
- **Outcome:** Added regression coverage for an important service-health calculation edge case.

---

## Activity 3 - Identify duplicated incident lookup logic

- **Task / prompt given to Code0:** Review `server/src/services/incidentService.js` and identify one small, low-risk refactor without modifying files.
- **What Code0 produced:**
  - Identified duplicated `Incident.findById(id)` and 404 handling in `update()`, `addUpdate()` and `resolve()`.
  - Recommended a private helper named `findIncidentOrThrow(id)`.
  - Recommended keeping `getById()` separate because it uses a populated, lean query.
- **What I verified myself:** Reviewed the helper and confirmed that it preserves the existing lookup behaviour, not-found error and execution order.
- **What I changed or rejected, and why:** Implemented `findIncidentOrThrow(id)` and reused it in `update()`, `addUpdate()` and `resolve()`. Kept `getById()` unchanged because its populated query serves a different purpose.
- **Verification:**
  - Backend tests: **46/46 passed across 6 suites** at the time.
  - ESLint: passed with no reported errors.
- **Outcome:** Reduced duplicated lookup and error-handling logic without changing the public API or intended incident lifecycle behaviour.

---

## Verification summary (at the time of these activities)

| Check                         | Result          |
| ----------------------------- | --------------- |
| Backend automated tests       | 46/46 passed    |
| Backend ESLint                | Passed          |
| Incident service refactor     | Implemented and tested |
| Service-health regression test | Implemented and passed |
