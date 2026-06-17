# Ranger — Module List

Master catalog of every module in the Ranger (Offline Data Collection) product. This file is read by all three Cursor agents (`.cursor/rules/code-agent.mdc`, `docs.mdc`, `test-agent.mdc`) before any work begins — it defines build order and current status. Keep it accurate; an agent that reads a stale status here will work on the wrong thing.

Source PRD: `PRD.md`

## Phase 1 — Frontend Mock Prototype (current)

All modules below use mock data only. No real database, auth, or API calls belong in Phase 1 — see `PRD.md` §10 Technical Scope.

| # | Module | What it's about | Slug | Status | PRD source | Files |
|---|--------|------------------|------|--------|-------------|-------|
| 1 | Project List | Entry screen — see all projects with status (Draft/Active/Paused/Completed), open one or start a new one. | `01-project-list` | IN_PROGRESS | §7.1 | [prd](./01-project-list/prd.md) · [tasks](./01-project-list/tasks.md) · [test](./01-project-list/test.md) |
| 2 | Project Creation Wizard | Multi-step flow to create a project: basic details, study type, survey selection, collection type, agents, contacts (if assigned), review & create. | `02-project-creation-wizard` | PENDING | §6.1, §7.2, §7.3 | [prd](./02-project-creation-wizard/prd.md) · [tasks](./02-project-creation-wizard/tasks.md) · [test](./02-project-creation-wizard/test.md) |
| 3 | Project Dashboard | Per-project overview — key progress metrics, completion %, agent performance, alerts. | `03-project-dashboard` | PENDING | §7.8 (project level), §8.2 | [prd](./03-project-dashboard/prd.md) · [tasks](./03-project-dashboard/tasks.md) · [test](./03-project-dashboard/test.md) |
| 4 | Contacts & Cases | Manage the cases inside a project — upload/view contacts, bulk assignment, auto-distribution, case status tracking. | `04-contacts-and-cases` | PENDING | §7.5, §7.6, §8.3 | [prd](./04-contacts-and-cases/prd.md) · [tasks](./04-contacts-and-cases/tasks.md) · [test](./04-contacts-and-cases/test.md) |
| 5 | Agent Management | Add agents to a project, see their workload, reassign cases from an agent's detail view. | `05-agent-management` | PENDING | §7.4, §7.8 (agent level), §8.4 | [prd](./05-agent-management/prd.md) · [tasks](./05-agent-management/tasks.md) · [test](./05-agent-management/test.md) |
| 6 | Response Handling | Rules for how many responses a case can have — one for single-survey projects, multiple for longitudinal ones. | `06-response-handling` | PENDING | §7.7 | [prd](./06-response-handling/prd.md) · [tasks](./06-response-handling/tasks.md) · [test](./06-response-handling/test.md) |

## Future — out of scope until explicitly prioritized

| Module | What it's about | Slug | Status | PRD source | Notes |
|--------|------------------|------|--------|-------------|-------|
| Case Details | Detailed per-case timeline — visit history, activity log. | `07-case-details` | FUTURE | §8.5 | Explicitly marked Future in the PRD. Do not build until this status changes. |
| Real backend / persistence | Replace the mock data layer with a real database, API, and auth. | — | FUTURE | §9 | Phase 2 — see Build Phases in `code-agent.mdc`. |

**Status legend:** PENDING → IN_PROGRESS → READY_FOR_TEST → FAILED_TEST → PASSED. A module is fully PASSED only when every task in its `tasks.md` is PASSED.

**Build order rule:** work top to bottom. Do not start module *n+1* while module *n* is not PASSED, unless explicitly told to skip ahead.
