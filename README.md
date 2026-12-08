# CivicRoute — AI-Assisted Civic Complaint Routing & Delay Visibility Platform

A role-based frontend prototype for transparent civic complaint intake, human-verified AI responsibility routing, departmental task execution, and cross-department delay and referral oversight.

> **Prototype Scope Notice:** This application is a frontend prototype demonstrating end-to-end workflows using realistic simulated data persisted in `localStorage`. It simulates municipal departments and coordination procedures rather than connecting to live government backends.

---

## Core Design Principles

The interface is structured around **Shneiderman's 8 Golden Rules** and **Norman's 7 Design Principles**:

- **Consistency & Non-Color-Only Status Encoding:** Unified Sage Green, Warm Cream, and Brass Gold visual system paired with explicit status icons, borders, text labels, and overdue day counters (`StatusBadge`, `PriorityBadge`).
- **AI vs. Human Decision Separation:** AI-extracted issues, confidence percentages, uncertainty notes, and supporting legal clauses are visually styled in dashed lavender panels, distinct from human officer approvals and manual overrides.
- **User Control & Error Prevention:** Officers can edit AI issues, approve/remove/manually add authorities (with mandatory recorded reasons), validate task fields before forwarding, and review confirmation dialogs before rejections, duplicates, referrals, or formal escalations.
- **Reducing Memory Load:** Split-screen workbenches keep the original citizen description, interactive district map pin, and uploaded photographs pinned beside active review and task-processing forms.
- **Delay Attribution Clarity:** Distinguishes *System-Detected Inactivity* (elapsed time without updates) from *Department-Recorded Delay Reasons* and *Unknown/Unrecorded* causes, and separates *Confirmed* vs. *Proposed/Assumed* interdepartmental dependencies.

---

## Visual System & Palette

- **Sage Green:** `#273426` / `#4B5E47` / `#EEF3EC` — Primary navigation, action buttons, and grounded structural accents.
- **Warm Cream:** `#F6F1E7` / `#EFE7D6` / `#FFFFFF` — Breathable canvas and card surfaces (`16px` base font size).
- **Brass Gold:** `#B59449` / `#8A6D2B` / `#D6BE82` — Active role indicators, primary hero CTAs, and highlight borders.

---

## Role-Based Access Control (RBAC) & Demo Accounts

Authentication is required upon launch via the Role-Based Sign In / Sign Up Portal (`src/components/AuthPortal.jsx`). Each account accesses only its authorized workspace, with quick role-switching available through authenticated account switching (`src/components/AuthModal.jsx`).

All sample accounts use the password **`demo123`** (or 1-click sign-in buttons on the login screen):

| Role | Name | Email | Scope / Department |
| :--- | :--- | :--- | :--- |
| **Citizen** | Nadia Karim | `nadia.karim@example.org` | Citizen Portal |
| **Admin / Review Officer** | Tariq Mahmood | `tariq.admin@civicroute.gov` | Central Intake & AI Verification |
| **Department Staff** | Eng. Farah Siddiqui | `farah.roads@civicroute.gov` | Municipal Roads & Infrastructure (`PWD-R`) |
| **Department Staff** | Eng. Kamran Malik | `kamran.water@civicroute.gov` | Water & Sanitation Authority (`WSA`) |
| **Coordination Officer** | Ayesha Noor | `ayesha.coord@civicroute.gov` | Cross-Department Oversight |

New accounts for any of the four roles (including selecting any of the 5 simulated municipal departments) can also be created directly from the **Sign Up** tab.

---

## Four Role-Based Interfaces

### 1. Citizen Portal (`src/portals/citizen/`)
- **Home (`CitizenHome.jsx`):** Welcome banner, prominent *Report a Complaint* action, 4-step workflow guide, recent complaints summary, and civic helpline details.
- **Submit a Complaint (`SubmitComplaint.jsx`):** Required description validation, interactive clickable district map (`CivicMap.jsx`) synced with street address input, optional photo upload with preview, review-before-submit step, and Tracking ID confirmation.
- **My Complaints & Live Tracking (`MyComplaints.jsx`, `ComplaintTracking.jsx`):** Searchable/filterable complaint list, chronological timeline, plain-language issue breakdown, separate authority cards separating *Expected Responsibility* from *Actual Actions Taken*, delay/referral visibility, and inline responses to officer clarification requests.
- **Notifications & Profile (`CitizenNotifications.jsx`, `CitizenProfile.jsx`):** Action-required alerts separated from routine updates, plus profile, password, and notification preference management.

### 2. Admin / Complaint Review Officer Dashboard (`src/portals/review/`)
- **Overview & Incoming Queue (`ReviewOverview.jsx`, `IncomingComplaints.jsx`):** Clickable stage KPI cards and searchable/filterable complaint table.
- **6-Step Complaint Workbench (`ComplaintWorkbench.jsx`):**
  - *C. Screening & Review:* Checklist, location clarity indicators, side-by-side duplicate comparison, clarification requests, duplicate marking, and rejection with recorded reasons.
  - *D. AI Analysis:* Editable AI-identified issues, authority suggestions with confidence/uncertainty indicators, expandable legal/policy clauses, and manual authority overrides with mandatory reasons.
  - *E. Authority Decision:* Side-by-side comparison and overlap/jurisdiction conflict warnings.
  - *F. Task Preparation:* Per-department task cards, priority/timeframe, prerequisite dependency selection, validation, and task preview.
  - *G. Final Review & Forwarding:* Confirmation modal and dispatch summary.
  - *H. History & Audit:* Chronological audit log distinguishing Citizen, AI System, Review Officer, Department, and Coordination actions.
- **Clarification Center & Reports (`ClarificationCenter.jsx`, `ReviewReports.jsx`):** Two-way citizen clarification threads and intake workload charts.

### 3. Department Dashboard (`src/portals/department/`)
- **Simulated Department Switcher (`DepartmentLayout.jsx`):** Switch between `PWD-R`, `WSA`, `EPS`, `PHWM`, and `TME` to inspect department-scoped tasks.
- **Overview & Incoming Tasks (`DepartmentOverview.jsx`, `IncomingTasks.jsx`):** Status KPIs (including non-color-only overdue indicators) and filterable task table.
- **Task Workspace (`TaskWorkspace.jsx`):** Accept, reject (with reason), request clarification, or refer to another authority; separate *Assigned Responsibility* from *Actual Work Performed* with **Save Incomplete Draft**, delay reason recording, completion report preview/submission, and activity timeline.
- **Referrals & Reports (`DepartmentReferrals.jsx`, `DepartmentReports.jsx`):** Visual referral chains showing current action owners and departmental metrics.

### 4. Coordination Officer Dashboard (`src/portals/coordination/`)
- **Overview & Complaint Coordination (`CoordinationOverview.jsx`, `ComplaintCoordination.jsx`):** Cross-department bottleneck cards and multi-department complaint-to-task progress matrices.
- **Task Monitoring & Delay Analysis (`TaskMonitoring.jsx`, `DelayAnalysis.jsx`):** Sortable cross-department table and delay breakdown separating system-detected inactivity from recorded reasons.
- **Referrals, Dependencies & Escalation (`ReferralDisputes.jsx`, `InterdepartmentalCoord.jsx`, `EscalationFollowup.jsx`):** Visual multi-hop referral chains, responsibility dispute assignment, *Confirmed* vs. *Proposed/Assumed* dependency toggles, and two-tier *Ordinary Reminder* vs. *Formal Escalation* controls.
- **History & Reports (`CoordinationHistory.jsx`, `CoordinationReports.jsx`):** Source-filtered unified audit timeline and system-wide performance charts.

---

## Project Structure

```text
ai-assisted-civic-complaint-routing/
├── public/
│   └── images/                 # Hero photography, illustrations, and sample photo assets
├── src/
│   ├── components/             # AuthPortal, AuthModal, RoleSwitcherBar, DashboardShell, CivicMap, Modal, StatusBadge, SimpleCharts, Toast, Icons
│   ├── context/                # PlatformContext (reactive localStorage state & RBAC) and usePlatform helpers
│   ├── data/                   # seedData.js (departments, realistic complaints, tasks, notifications, demo accounts)
│   ├── portals/
│   │   ├── citizen/            # Citizen Portal views
│   │   ├── review/             # Admin / Complaint Review Officer views
│   │   ├── department/         # Department Staff views
│   │   └── coordination/       # Coordination Officer views
│   ├── App.jsx                 # Authenticated role router
│   ├── index.css               # Sage Green, Warm Cream & Brass Gold design tokens & layout styles
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

### Prerequisites
- Node.js `v20+` (verified with `v24.12.0`) and `npm`

### Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run ESLint checks
npm run lint

# Build for production
npm run build
```

Use the **Reset** button in the top navigation bar at any time to restore the initial sample complaints, tasks, referrals, and timelines.
