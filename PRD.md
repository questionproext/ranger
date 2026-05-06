# Product Requirements Document (PRD)

## Product: Offline Data Collection (Ranger)

---

## 1. Overview

The Offline Data Collection module enables organizations to conduct **field-based survey collection using agents**, with support for:

* One-time survey collection
* Longitudinal (case-based) studies
* Offline-first workflows

This product extends QuestionPro into a **field operations + case management system**.

---

## 2. Objectives

### Primary Goals

* Enable offline-first survey collection
* Support agent-based workflows
* Support longitudinal studies (multi-response per case)
* Provide structured assignment and tracking

### Success Criteria

* Project creation time < 5 minutes
* High completion rate for assigned workflows
* Clear visibility into progress and bottlenecks
* Seamless support for repeated data collection (longitudinal)

---

## 3. Users

### Project Manager (PM)

* Creates and manages projects
* Assigns agents and contacts
* Tracks progress and performance

### Agent

* Field enumerator
* Collects responses
* Works offline and syncs later

---

## 4. Core Concepts

### Project

Container for a field data collection initiative.

Includes:

* Study Type
* Survey(s)
* Agents
* Cases
* Optional contacts
* Progress tracking

---

### Study Type (NEW)

Defined during project creation.

#### 1. Single Survey Collection

* One response per respondent
* Simpler workflow
* Minimal tracking

#### 2. Longitudinal / Case-Based Study

* Multiple responses per case
* Supports repeated visits or waves
* Enables lifecycle tracking

---

### Survey

* Existing QuestionPro survey
* Used for data collection
* In longitudinal studies, may represent a visit or wave

---

### Contact

* Represents a respondent/entity
* Used to create cases in assigned workflows
* Optional in open collection

---

### Case (Core System Entity)

Represents a **unit of work for a respondent/entity**.

#### Structure:

* One case per contact (assigned collection)
* Created dynamically in open collection

#### Behavior:

* Assigned to an agent
* Tracks lifecycle and activity
* Can have multiple responses (longitudinal)

---

### Response

* Survey submission
* Linked to a case
* Multiple responses allowed per case (longitudinal)

---

### Agent

* QuestionPro user with agent role
* Assigned to cases
* Responsible for data collection

---

## 5. Collection Types

### Open Collection

* No predefined contacts
* Cases created dynamically
* Agents can collect from anyone

---

### Assigned Collection

* Predefined contacts
* Cases created from contacts
* Structured assignment and tracking

---

## 6. User Flows

### 6.1 Project Creation Flow

1. Basic Details

   * Project Name
   * Description
   * Study Type
   * Optional dates

2. Survey Selection

3. Collection Type

4. Agents

5. Contacts (Assigned only)

6. Review & Create

---

### 6.2 Case Lifecycle (NEW)

Each case goes through:

* Not Started
* In Progress
* Completed
* (Optional future: Follow-up required)

---

### 6.3 Agent Flow (Future Phase)

1. View assigned cases
2. Start survey
3. Save draft
4. Submit response
5. Repeat for follow-ups (longitudinal)

---

## 7. Functional Requirements

### 7.1 Project Management

* Create and edit project
* View project list
* Status:

  * Draft
  * Active
  * Paused
  * Completed

---

### 7.2 Study Type Selection

* Must select:

  * Single Survey OR Longitudinal
* Cannot be changed after project activation

---

### 7.3 Survey Selection

* Select survey(s)
* Display metadata:

  * Name
  * Question count
  * Estimated time

---

### 7.4 Agent Management

* Add agents to project
* Assign agents to cases
* Display workload

---

### 7.5 Contact & Case Creation

#### Assigned Collection:

* Upload contacts
* Create one case per contact

#### Open Collection:

* Cases created dynamically

---

### 7.6 Assignment

* Each case assigned to one agent
* Supports:

  * Bulk assignment
  * Auto-distribution
  * Reassignment

---

### 7.7 Response Handling

#### Single Survey:

* 1 case → 1 response

#### Longitudinal:

* 1 case → multiple responses
* Responses represent visits/waves

---

### 7.8 Progress Tracking

#### Project Level:

* Total cases
* Completed cases
* Completion %

#### Agent Level:

* Assigned cases
* Completed cases
* Performance %

#### Case Level:

* Status
* Last activity
* Response count

---

## 8. UX Requirements

### 8.1 Project Creation (Desktop-first)

* Multi-step wizard
* Study Type selection in Step 1
* Simple and fast setup

---

### 8.2 Project Dashboard

* Key metrics
* Progress overview
* Agent performance
* Alerts and insights

---

### 8.3 Contacts / Cases Screen

* Bulk assignment
* Auto-distribution
* Status tracking

---

### 8.4 Agent Details

* Assigned cases
* Performance metrics
* Reassignment actions

---

### 8.5 Future: Case Details

* Timeline of responses
* Visit history
* Activity logs

---

## 9. Non-Functional Requirements

### Performance

* Handle 10K+ cases
* Fast table interactions

### Offline Capability (Future)

* Store responses locally
* Sync when online

### Security

* Org-based access
* Agent-level data isolation

---

## 10. Technical Scope (Current Phase)

* Frontend-only prototype
* Mock data
* Case abstraction implemented in UI logic
* Stack:

  * Next.js
  * WickUI
  * Tailwind

---

## 11. Assumptions

* One case per contact (assigned)
* Multiple responses allowed only for longitudinal studies
* Case is not explicitly exposed in UI (uses “Contacts” terminology)
* Dates are optional during project creation

---

## 12. Future Enhancements

* Visit / wave configuration
* Case timelines
* Automated follow-ups
* Smart assignment rules
* Agent mobile app
* Geo-tagging
* Audit logs

---

## 13. Success Metrics

* Project setup time
* Completion rate
* Agent productivity
* Case completion efficiency
* Response consistency (longitudinal)

---

## 14. Summary

This product evolves QuestionPro into:

👉 A **field data collection + case management platform**

Supporting:

* One-time surveys
* Longitudinal studies
* Agent-driven workflows
* Offline-first execution

With **cases as the core abstraction for managing work over time**.
