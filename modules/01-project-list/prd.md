# Module 1 — Project List (PRD)

Source: `PRD.md` §7.1 (Project Management — view project list, status), with supporting context from §2 (Success Criteria), §4 (Project concept), §5 (Collection Types), and §8.1 (Desktop-first).

Phase: 1 (frontend-only prototype, mock data, no backend). See Build Phases in `.cursor/rules/code-agent.mdc`.

---

## 1. Module Overview

The Project List is the entry screen of Ranger. When a Project Manager opens the app, they land here. It shows every field data collection project in one table, lets them scan status at a glance, search and filter the list, open a project, and start creating a new one.

This module owns only the list/landing experience. It does not own project creation (Module 2), the per-project dashboard (Module 3), or any case/agent management screens.

---

## 2. Goals

- Give the PM a single screen that lists all projects with their key attributes and current status.
- Make it fast to find a project by name and to narrow the list by status and collection type.
- Provide a clear, single primary action to start creating a new project.
- Let the PM open a project from the list (navigates to that project's screen, owned by Module 3).
- Surface meaningful empty states for both "no projects exist yet" and "no projects match the current filters."

---

## 3. Non-Goals

- Building or editing a project (Module 2 — Project Creation Wizard).
- Rendering the per-project dashboard or its metrics (Module 3).
- Managing contacts, cases, agents, or responses (Modules 4–6).
- Deleting, duplicating, archiving, pausing, or otherwise mutating projects from the list.
- Any real persistence, API call, or authentication (Phase 2).

---

## 4. Primary Users

- **Project Manager (PM)** — the only user of this screen. The PM scans, filters, opens, and creates projects.

The Agent role has no interaction with this module in Phase 1 (the agent-facing flow is Future Phase per PRD §6.3).

---

## 5. Current Phase & Scope

- Phase 1: frontend-only, mock data, no backend, no auth.
- All project data comes from a mock dataset read through a data-access function in `src/lib/`, not from a network call.
- No write operations — the list is read-only aside from local search/filter state.

---

## 6. Entry Points / Routes

- `/` redirects to `/projects` (already implemented in `src/app/page.tsx`).
- `/projects` — the Project List page. Implemented at `src/app/(dashboard)/projects/page.tsx`.
- "Create Project" links to `/projects/create` (owned by Module 2).
- A project row links to `/projects/{id}` (owned by Module 3).

The page renders inside the dashboard shell (`src/app/(dashboard)/layout.tsx`) with the WickUI app header and sidebar; the sidebar's "Projects" item is the active route.

---

## 7. User Flows

1. PM opens the app → redirected to `/projects` → sees the full project list.
2. PM types in the search box → list narrows to projects whose name matches (case-insensitive substring).
3. PM picks a Status filter (Draft / Active / Paused / Completed / All) → list narrows accordingly.
4. PM picks a Type filter (Open / Assigned / All) → list narrows accordingly.
5. PM combines search + filters → list reflects all active criteria together; a "Clear filters" affordance resets them.
6. PM clicks a project name → navigates to `/projects/{id}`.
7. PM clicks "Create Project" → navigates to `/projects/create`.
8. If no project matches the current filters → "no matches" empty state with guidance to adjust filters.
9. If the dataset is empty → "no projects yet" empty state encouraging creation.

---

## 8. Screens

### 8.1 Project List page (`/projects`)

Sections, top to bottom:

1. **Page header** — title ("Offline Data Collection") and a short subtitle, with the primary "Create Project" button aligned to the right.
2. **Filter bar** — a search input, a Status select, a Type select, and a "Clear filters" action that appears only when any filter/search is active.
3. **Project table** — one row per project showing the columns in §9.2, with a row-level empty state when there are no matching rows.

---

## 9. Functional Requirements

### 9.1 Data source

- Projects are read through a single data-access function (e.g. `getProjects()`) exported from `src/lib/`, which returns the mock dataset. Components must not import the raw mock array directly — this keeps the Phase 2 backend swap realistic (see `.cursor/rules/code-agent.mdc` Data Model Rules).

### 9.2 Table columns

Each row displays:

| Column | Source field | Notes |
|--------|--------------|-------|
| Project Name | `name` | Clickable link to `/projects/{id}`; shows `surveyName` as a secondary line beneath. |
| Type | `type` | `Open` or `Assigned`, shown as a colored badge. |
| Contacts | `totalContacts` | Numeric, right-aligned. Show `—` for `Open` projects (open collection has no predefined contacts, PRD §5). |
| Agents | `assignedAgents` | Numeric, right-aligned. |
| Submissions | `completedSubmissions` | Numeric, right-aligned. |
| Status | `status` | One of `Draft` / `Active` / `Paused` / `Completed`, shown as a colored status pill. |
| Last Updated | `lastUpdated` | Human-readable date/time (e.g. "Apr 27, 2026, 10:30 AM"), not a raw ISO string. |

### 9.3 Search

- A text input filters rows by project `name` using a case-insensitive substring match.
- Search combines with the Status and Type filters (logical AND).

### 9.4 Status filter

- Options: `All Statuses`, `Draft`, `Active`, `Paused`, `Completed`.
- Selecting a specific status shows only projects with that status. `All Statuses` shows every status.

### 9.5 Type filter

- Options: `All Types`, `Open`, `Assigned`.
- Selecting a specific type shows only projects of that collection type.

### 9.6 Clear filters

- A "Clear filters" control is visible only when search text is non-empty or either filter is not on its "All" option.
- Clicking it resets search to empty and both selects back to their "All" option.

### 9.7 Navigation

- Clicking a project name navigates to `/projects/{id}`.
- Clicking "Create Project" navigates to `/projects/create`.

---

## 10. Data Requirements

### 10.1 TypeScript shape

The list uses the existing `Project` type (`src/types/project.ts`):

```ts
export type ProjectStatus = 'Draft' | 'Active' | 'Completed' | 'Paused';
export type ProjectType = 'Open' | 'Assigned';

export interface Project {
  id: string;
  name: string;
  surveyName: string;
  type: ProjectType;
  totalContacts: number;
  assignedAgents: number;
  completedSubmissions: number;
  status: ProjectStatus;
  lastUpdated: string; // ISO 8601 timestamp
}
```

Note: `studyType` (single vs longitudinal) is not part of the list row and is not required by this module. It belongs to the Project Creation Wizard (Module 2) and per-project screens. Do not add it here.

### 10.2 Mock dataset

- Lives in `src/lib/mock-projects.ts` and is exposed through the data-access function in §9.1.
- Must contain a realistic spread covering every `ProjectStatus` value (at least one `Draft`, `Active`, `Paused`, and `Completed`) and both `ProjectType` values.
- Open-collection projects must have `totalContacts: 0` (rendered as `—`).
- At least one `Draft` project should show zero agents/submissions to exercise the "new project" visual state.
- `lastUpdated` values must be valid ISO 8601 strings.

---

## 11. UX Requirements

- Desktop-first (PRD §8.1). The screen is constrained to a sensible max width and centered.
- The "Create Project" primary action is always visible in the header, above the fold.
- Status is communicated with a text label inside the pill, not by color alone (accessibility — see §12 of the test plan and PRD §8).
- Numeric columns are right-aligned and use tabular figures for clean scanning.
- The list should feel fast and uncluttered, consistent with the "simple, fast" product philosophy in `.cursor/rules/docs.mdc`.

---

## 12. Error & Empty States

- **No projects at all** (empty dataset): show a centered empty state with a heading like "No projects yet" and a one-line prompt to create the first project.
- **No matching projects** (filters/search exclude everything): show a centered empty state like "No projects match your filters" with a prompt to adjust the search or filters.
- The two empty states must be visually distinguishable by their copy (the "no matches" message must reference filters).
- There are no network/error states in Phase 1 because there is no network call.

---

## 13. Mobile / Responsive Requirements

- Desktop-first is the priority. The layout must not break on a laptop or tablet width: no horizontal page overflow, the filter bar wraps gracefully, and the table remains scrollable rather than clipping critical columns.
- Full phone-width optimization is not required for Phase 1.

---

## 14. Acceptance Criteria

1. Visiting `/` redirects to `/projects`.
2. `/projects` lists every project from the mock dataset with all columns in §9.2 populated and `lastUpdated` shown as a formatted date, not a raw ISO string.
3. Each `ProjectStatus` renders as a labeled status pill; the four statuses are all representable from the mock data.
4. Searching by name filters rows case-insensitively and combines (AND) with the active filters.
5. The Status filter and Type filter each narrow the list correctly, and "All" options show everything for that dimension.
6. "Clear filters" appears only when a filter/search is active and resets all of them.
7. Open-collection projects render `—` for Contacts.
8. Clicking a project name navigates to `/projects/{id}`; clicking "Create Project" navigates to `/projects/create`.
9. The "no projects yet" and "no matching projects" empty states each render under the correct conditions and are distinguishable.
10. Project data is read through a data-access function in `src/lib/`, not by importing the raw mock array into the page.
11. `npm run lint`, `npm run build`, and `npx tsc --noEmit` all pass.

---

## 15. Out of Scope (Phase 2/3 — do not build here)

- Creating, editing, or deleting projects from the list.
- Pagination, server-side sorting, or column sorting (unless a later task explicitly adds it).
- Real data fetching, API routes, server actions, persistence, or auth.
- Per-project dashboard metrics, completion %, or agent performance (Module 3).
- Study Type, survey selection, or any wizard step (Module 2).
- Bulk actions, multi-select, or row-level menus.
