# Module 1 — Project List (Tasks)

Module: Project List (`01-project-list`)
Source PRD: `PRD.md` §7.1 · Module PRD: `modules/01-project-list/prd.md`

---

## 1. Module Status

`IN_PROGRESS`

The project list page, `Project` type, and mock dataset already exist in the repo. The remaining work is to align the data-access layer with the project rules and to add the required automated tests. The module is PASSED only when every task below is `PASSED`.

---

## 2. Task Status Definitions

- `PENDING` — not started.
- `IN_PROGRESS` — Code Agent is actively working on it.
- `READY_FOR_TEST` — implementation complete; awaiting the Test Agent.
- `FAILED_TEST` — Test Agent found issues; Code Agent fixes only those issues.
- `PASSED` — Test Agent validated against acceptance criteria. Only the Test Agent sets this.
- `BLOCKED` — cannot proceed; reason documented in the task.

Work top to bottom. Do the first `PENDING` or `FAILED_TEST` task only. Do not combine or skip ahead.

---

## 3. Implementation Tasks

### Task 1 — Confirm `Project` types cover the list model
Status: `PENDING`

- Verify `src/types/project.ts` defines `ProjectStatus`, `ProjectType`, and `Project` exactly as in the module PRD §10.1.
- Do not add `studyType` or any Module 2/3 fields here.
- Acceptance: types compile and match PRD §10.1.

### Task 2 — Introduce a data-access function for projects
Status: `PENDING`

- Add a `getProjects()` function in `src/lib/` (e.g. `src/lib/data/projects.ts`) that returns the mock dataset, so the page no longer imports the raw `MOCK_PROJECTS` array directly (PRD §9.1; `.cursor/rules/code-agent.mdc` Data Model Rules).
- Keep `src/lib/mock-projects.ts` as the dataset; the data-access function reads from it.
- Update `src/app/(dashboard)/projects/page.tsx` to consume `getProjects()`.
- Acceptance: no component imports the raw mock array directly; the page renders identically.

### Task 3 — Verify mock dataset coverage
Status: `PENDING`

- Ensure `src/lib/mock-projects.ts` covers all four statuses and both types, with at least one `Open` project (`totalContacts: 0`) and one `Draft` with zero agents/submissions (PRD §10.2).
- Acceptance: dataset matches PRD §10.2; all `lastUpdated` values are valid ISO 8601.

### Task 4 — Verify project table columns and formatting
Status: `PENDING`

- Confirm the table renders all columns in PRD §9.2: Project Name (link + survey subtitle), Type badge, Contacts (`—` for Open), Agents, Submissions, Status pill, Last Updated (formatted date).
- Acceptance: every column renders per PRD §9.2; `lastUpdated` is formatted, not raw ISO.

### Task 5 — Verify search and filters
Status: `PENDING`

- Confirm case-insensitive name search, Status filter, and Type filter, all combining with AND (PRD §9.3–§9.5).
- Confirm "Clear filters" appears only when active and resets all criteria (PRD §9.6).
- Acceptance: search + both filters behave per PRD §9.3–§9.6.

### Task 6 — Verify navigation
Status: `PENDING`

- Confirm `/` redirects to `/projects`, project name links to `/projects/{id}`, and "Create Project" links to `/projects/create` (PRD §6, §9.7).
- Acceptance: all three navigations work.

### Task 7 — Verify empty states
Status: `PENDING`

- Confirm the "no projects yet" state (empty dataset) and the "no projects match your filters" state (filters exclude all rows) both render and are distinguishable (PRD §12).
- Acceptance: both empty states render under the correct conditions with distinct copy.

---

## 4. Testing Tasks

### Task 8 — Add the test toolchain (if missing)
Status: `PENDING`

- Check `package.json`. There is currently no test runner. Add Playwright (E2E) and Vitest (unit) with the minimal config needed, plus `test`/`test:e2e` scripts. Do not add unrelated dependencies.
- Acceptance: `npx playwright test` and the unit runner run (even with zero/placeholder tests) without config errors.

### Task 9 — Playwright E2E: list, filter, navigate, empty states
Status: `PENDING`

- Cover the scenarios in `test.md` §2: list renders all projects, search filters, status/type filters, combined filters, clear filters, project link navigation, "Create Project" navigation, and the "no matching projects" empty state.
- Acceptance: all listed E2E specs pass.

### Task 10 — Unit tests: data access and filter/format logic
Status: `PENDING`

- Cover `test.md` §3–§4: `getProjects()` returns the dataset, mock-data shape integrity, name-search/filter logic, and `lastUpdated` formatting.
- Acceptance: all listed unit specs pass.

### Task 11 — Build health
Status: `PENDING`

- Run `npm run lint`, `npm run build`, `npx tsc --noEmit` and fix any issues this module introduces.
- Acceptance: all three commands pass.

---

## 5. Acceptance Criteria

All acceptance criteria from `modules/01-project-list/prd.md` §14 must be met, plus the Pass Criteria in `modules/01-project-list/test.md` §9. The module is done only when every task above is `PASSED`, the required Playwright and unit tests exist and pass, and lint/typecheck/build pass.

---

## 6. Code Agent Rules

Follow `.cursor/rules/code-agent.mdc`:

- Work only on the first `PENDING`/`FAILED_TEST` task; set it `IN_PROGRESS`, then `READY_FOR_TEST` when done with an implementation summary, files changed, commands run, manual verification steps, and known limitations.
- Stay inside this module's scope: `src/app/(dashboard)/projects/page.tsx`, `src/types/project.ts`, `src/lib/` project data, and module tests. Touch shared shell files only if a task requires it, and flag it in the handoff.
- Phase 1 only — mock data, no backend, no auth. Do not add `studyType` or Module 2/3 features.
- Run the Test Agent after each `READY_FOR_TEST` task; do not start the next task until the current one is `PASSED`.

---

## 7. Test Agent Rules

Follow `.cursor/rules/test-agent.mdc`:

- Test only the first task marked `READY_FOR_TEST` against this module's `prd.md` and `test.md`.
- Validate functional correctness, mock-data shape, phase boundaries (no real network/auth), module boundaries, responsive behavior, accessibility basics, and build health.
- Do not modify source code; report issues using the required Issue Format. Set `PASSED` or `FAILED_TEST` only on the task you tested.
- When every task is `PASSED`, mark the module `PASSED` in `modules/list.md`, add `Module Status: PASSED` here, and set the next module `IN_PROGRESS`.
