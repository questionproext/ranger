# Project: QP Field / Offline Data Collection UX

We are building only the frontend/UX prototype for an offline data collection product inside QuestionPro.

Do not build backend APIs, database schema, auth, sync engine, or production integrations unless explicitly asked.

## Core Concepts

- Project: field data collection container
- Study Type: either Single Survey Collection or Longitudinal / Case-Based Study
- Survey: existing QuestionPro survey attached to a project
- Agent: QuestionPro user with type agent
- Contact: person/entity to be surveyed
- Case: internal work unit for a respondent/entity inside a project
- Visit / Wave: a scheduled or logical data collection point in a longitudinal study
- Response: survey submission linked to a case and optionally a visit/wave
- Assignment: case/contact assigned to an agent

## Study Types

### Single Survey Collection
- One response per respondent/contact/case
- Best for one-time field surveys, event surveys, intercept surveys, and simple assigned collection

### Longitudinal / Case-Based Study
- One case can have multiple responses over time
- Best for baseline and follow-up studies, patient tracking, household studies, and panel research
- Supports visits/waves conceptually

## Collection Types

### Open Collection
- No predefined contacts required
- Agents can collect responses from anyone
- Cases may be created dynamically

### Assigned Collection
- Contacts are predefined
- Cases are created from contacts
- Cases are assigned to agents

## Primary PM Flows

1. Create project
2. Select Study Type inside Basic Details
3. Attach survey
4. Choose Collection Type: Open or Assigned
5. Add agents
6. Add contacts/cases if Assigned
7. Assign contacts/cases to agents
8. Review and create project
9. Track progress from Project Dashboard

## Primary Agent Flows

1. See assigned projects
2. See assigned cases/contacts
3. Open survey
4. Collect response offline
5. Save draft or complete
6. For longitudinal studies, collect multiple responses across visits/waves
7. Sync later

## UX Principles

- Keep language simple: Projects, Contacts, Agents, Assignments, Progress
- Avoid exposing “Cases” too heavily unless the screen is specifically about case management
- Use “Case” internally as the core work unit
- For longitudinal studies, introduce “Visits” or “Waves” when needed
- Design mobile-first for agents
- Design desktop-first for PM/admin
- Use mock data only
- Use Tailwind and wick-ui (@npm-questionpro/wick-ui-lib)
- Prioritize clickable UX over backend correctness

## UI Library

- Use QuestionPro WickUI
- Do not use shadcn/ui
- Tailwind can be used for layout, spacing, and minor styling

## Global Rules

- Frontend-only prototype
- Do not build backend, auth, database, sync logic, or production integrations unless explicitly asked
- Use mock data for all screens
- Use QuestionPro WickUI components
- Do not use shadcn/ui

## Product Source of Truth

- Refer to `PRD.md` for all product definitions, flows, and requirements.
- If there is any ambiguity in UX or behavior, prioritize what is defined in `PRD.md`.
- Ensure all screens, flows, and terminology are consistent with `PRD.md`.
- Do not invent new concepts, fields, or workflows unless explicitly asked.
- If something seems missing or unclear, call it out instead of making assumptions.

## Alignment Rules

- Keep terminology consistent with PRD:
  - Project
  - Study Type
  - Survey
  - Agent
  - Contact
  - Case (internal)
  - Response
  - Visit / Wave (for longitudinal studies)

- Ensure:
  - Single Survey projects → 1 case = 1 response
  - Longitudinal projects → 1 case = multiple responses over time

- Collection Type behavior must align with PRD:
  - Open → dynamic case creation
  - Assigned → cases created from contacts

If unsure, prioritize UX completeness over technical correctness.