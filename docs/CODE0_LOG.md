## Activity 1 – Understanding Incident Service

- **Task / prompt given to Code0:** Asked Code0 to explain `server/src/services/incidentService.js`, including exported functions, incident lifecycle, allowed status transitions, validation, error handling, service status synchronization, dependencies, and potential edge cases.

- **What Code0 produced:** A detailed explanation of the incident service, its CRUD operations, status transition rules, service health synchronization, validation checks, and possible edge cases.

- **What I verified myself:** Reviewed the incident service source code and checked the transition table and service synchronization logic. Further verification of related controllers, routes, and tests is pending.

- **What I changed or rejected, and why:** No source code was modified because this was an explanation-only activity. Potential issues identified by Code0 were treated as observations requiring verification rather than automatically accepted as bugs.

- **Outcome:** Understood the incident service architecture, incident lifecycle, status transitions, validation, and how active incidents affect associated service health.


### Activity 2 — Identify missing incident edge-case tests

**Prompt:** Review `server/tests/integration/incidents.test.js`, identify three missing edge-case tests, recommend the most valuable one, and provide Jest/Supertest code. Do not modify files.

**Code0 output:**
- Identified missing coverage for service-status recalculation when incidents of different severities remain active.
- Recommended testing the transition from `outage` to `degraded` when the SEV1 incident is resolved but a SEV3 incident remains.
- Also identified missing service-status assertions for severity edits and reopening resolved incidents.
- Flagged the maintenance-status early-return as another untested behavior.

**Verification:** Compared the suggestions against the existing incident integration tests and the incident service logic. The proposed test uses the existing `setup()`, `open()`, and service GET patterns. The generated snippets require the `jstest` typo to be corrected to `test`. The suggested HTTP status codes should be confirmed by running the test.

**Changes made:** No application files modified.

**Outcome:** Found meaningful gaps in service-status synchronization coverage and prepared a focused regression test.

### Activity 3 — Identify duplicated incident lookup logic

**Prompt:** Review `server/src/services/incidentService.js` and identify one small, low-risk refactor without modifying files.

**Code0 output:**
- Identified duplicated `Incident.findById(id)` and 404 error handling in `update()`, `addUpdate()`, and `resolve()`.
- Proposed a private helper, `findIncidentOrThrow(id)`, to centralize this repeated logic.
- Explained why `getById()` should remain separate because it uses a populated, lean query.
- Recommended running incident integration tests, the full backend test suite, and ESLint.

**Verification:** Reviewed the proposed helper and confirmed that it preserves the same lookup, 404 error, and execution order in the three functions. The refactor has not yet been applied or tested.

**Changes made:** No application files modified.

**Outcome:** Identified a focused refactoring opportunity that can reduce duplication without changing the public API.