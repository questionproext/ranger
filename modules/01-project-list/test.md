# Module 1 — Project List (Test Plan)

Module: Project List (`01-project-list`)
Validates: `modules/01-project-list/prd.md` against `PRD.md` §7.1.

Phase 1 — frontend-only, mock data, no backend. All tests must pass without any real network call.

---

## 1. Test Strategy

- **Playwright (E2E)** drives the real `/projects` page in a browser: listing, search, filtering, clear-filters, navigation, and empty states.
- **Vitest (unit)** validates the data-access function, mock-data shape integrity, and pure filter/format logic in isolation.
- **Static checks** (`lint`, `build`, `tsc --noEmit`) guard type safety and build health.

Note: no test runner is in `package.json` yet (see `tasks.md` Task 8). If a runner cannot be added, the Test Agent documents that gap rather than failing the whole module over it, but the E2E and unit coverage below is required for a full `PASSED`.

---

## 2. Required Playwright E2E Tests

File suggestion: `e2e/project-list.spec.ts`.

1. **Redirect** — navigating to `/` lands on `/projects`.
2. **List renders** — `/projects` shows a row for every project in the mock dataset; the count matches `getProjects().length`.
3. **Columns present** — a known row shows project name, survey subtitle, type badge, contacts, agents, submissions, a status pill, and a formatted (non-ISO) Last Updated value.
4. **Open-collection contacts** — a project with `type: 'Open'` shows `—` in the Contacts column.
5. **Search by name** — typing a substring of one project's name narrows the table to matching rows; clearing the box restores the full list. Match is case-insensitive.
6. **Status filter** — selecting `Active` shows only `Active` projects; `All Statuses` restores all.
7. **Type filter** — selecting `Open` shows only `Open` projects; `All Types` restores all.
8. **Combined filters** — search + status + type apply together (AND).
9. **Clear filters** — the control is hidden with no active filter, appears once a filter/search is set, and resets everything when clicked.
10. **No-match empty state** — a search string matching nothing shows the "No projects match your filters" empty state.
11. **Navigate to project** — clicking a project name navigates to `/projects/{id}`.
12. **Navigate to create** — clicking "Create Project" navigates to `/projects/create`.

---

## 3. Required Unit Tests

File suggestion: `src/lib/__tests__/projects.test.ts` (and a sibling for filter logic).

1. `getProjects()` returns a non-empty array of `Project` objects.
2. The page (or its logic) does not import the raw `MOCK_PROJECTS` array directly — project reads go through `getProjects()`.
3. Name-search logic: filtering by a substring returns only matching projects (case-insensitive); empty query returns all.
4. Status-filter logic: filtering by a status returns only that status; the "all" sentinel returns everything.
5. Type-filter logic: filtering by `Open`/`Assigned` returns only that type; the "all" sentinel returns everything.
6. Combined filter logic returns the intersection (AND) of all active criteria.
7. Date-format helper turns a valid ISO string into the expected human-readable label and does not return the raw ISO string.

---

## 4. Required Validation Tests

1. Every project's `status` is one of `Draft` / `Active` / `Completed` / `Paused`.
2. Every project's `type` is one of `Open` / `Assigned`.
3. Open-collection projects have `totalContacts === 0` and therefore render `—`.
4. `assignedAgents`, `totalContacts`, and `completedSubmissions` are non-negative numbers.
5. The status pill text equals the project's status value (status is conveyed by text, not color alone).

---

## 5. Required Mock-Data Integrity Tests

1. Every entry in the mock dataset satisfies the `Project` shape in PRD §10.1 (all required fields present, correct primitive types).
2. `id` values are unique and non-empty.
3. `lastUpdated` is a valid ISO 8601 string parseable by `new Date(...)`.
4. The dataset includes at least one project for each `ProjectStatus` and each `ProjectType` (PRD §10.2).
5. No module code performs a `fetch`/network call to load projects (Phase 1 boundary).

---

## 6. Responsive Tests

1. At a desktop width (e.g. 1440px) the page renders without horizontal overflow.
2. At a tablet width (e.g. 768px) there is no horizontal page overflow, the filter bar remains usable (wraps if needed), and the "Create Project" action stays reachable. The table may scroll horizontally rather than clip critical columns.

---

## 7. Accessibility Tests

1. The search input and both filter selects have accessible, visible labels or placeholders.
2. The "Create Project" action and project-name links are reachable and activatable by keyboard.
3. Status is not communicated by color alone — the pill includes its text label.
4. Color contrast for text and status pills is reasonable (no obvious contrast failures).

---

## 8. Build Health Checks

```bash
npm run lint
npm run build
npx tsc --noEmit
```

Plus the configured test runners:

```bash
npx playwright test
# unit runner, e.g.:
npx vitest run
```

---

## 9. Pass Criteria

The module passes only when:

- All acceptance criteria in `modules/01-project-list/prd.md` §14 are met.
- All Playwright E2E specs in §2 pass.
- All unit, validation, and mock-data integrity tests in §3–§5 pass.
- Responsive (§6) and accessibility (§7) checks pass with no critical issues.
- `npm run lint`, `npm run build`, and `npx tsc --noEmit` all pass.
- No Phase 2/3 scope leaked in (no real network/auth/persistence) and no unrelated files were modified.
