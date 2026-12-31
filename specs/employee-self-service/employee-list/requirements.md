# Requirements: Employee List and Detail

- **Status:** Approved
- **Feature code:** EL
- **App(s):** employee-self-service-app, hrms-ess-backend
- **Source ticket:** ./ticket.md
- **Related:** ../employee-profile/requirements.md
- **Approver:** <you>

## 1. Summary
HR users manage the ARDB employee directory in one HRMS-styled area at `/self-service/employees`. The page shows the employee table (existing job-summary columns, search, filters, pagination); each row's three-dot (`⋮`) menu provides View, Edit, and Delete. Employee details are reachable **only from the Employee List**: clicking a row or View replaces the table with that employee's details in the same area, with a `Back to Employee List` action. There is no separate Employee Details tab, and the employee's own profile tab is labelled `My Profile` so it is not confused with HR employee records. Edit changes job fields only, and Delete requires confirmation. Employee profile data remains viewable and editable from the details view, reusing feature EP. The employee directory is not embedded on Dashboard.

> **Change 2026-12-25 (approved by requester):** removed the `Employees` / `Employee Details` tabs (AC-EL-12, AC-EL-17, AC-EL-18, AC-EL-28 revised), renamed the `ESS.NAV.PROFILE` tab to `My Profile`, and fixed the federated blank-page crash (NG0201 `_ViewRepeater`).
> **Change 2026-12-30 (requested by stakeholder):** upgraded `/self-service/employees/:employeeId` to use the two-column collapsible card edit layout (General Information with `Edit General Info` + `Attach Supporting Document` dropzone, Education with `+ Add New Degree`, Family with `+ Add Family Member`, `Save Draft` / `Review and Submit`) for HR editing any employee's info (`AC-EL-30..32`), added `POST /v1/employees/{employeeId}/profile/document` for HR document upload, made `/self-service/profile` (`My Profile`) strictly read-only (`AC-EP-15..16`), and resolved Module Federation dev OOM by skipping `@angular/cdk` and `@angular/material` from `shareAll`.

## 2. Actors and permissions
| Actor | Description | Rule |
|-------|-------------|------|
| HR | Views the list and any employee's details | Token has role `HR` |
| Employee | No access to this feature. Keeps using `/self-service/profile` (`My Profile` tab) for their own data | Role `EMPLOYEE` only |

## 3. User stories and acceptance criteria

### US-EL-01: View the employee list
**As an** HR user, **I want** to see all employees in a table, **so that** I can find the person I need.

| ID | Acceptance criterion |
|----|----------------------|
| AC-EL-01 | WHEN an HR user opens `/self-service/employees`, THE SYSTEM SHALL show the Employees tab with employee code, full name, position, department, branch, and a three-dot (`⋮`) row menu containing View, Edit, and Delete. |
| AC-EL-02 | WHEN the list loads, THE SYSTEM SHALL return 10 rows per page, sorted by employee code ascending, with the total record count. |
| AC-EL-03 | WHEN the user changes page or page size (10, 25 or 50), THE SYSTEM SHALL request that page from the backend. |
| AC-EL-04 | WHILE the list is loading, THE SYSTEM SHALL show a progress bar. |
| AC-EL-05 | IF no employee matches, THEN THE SYSTEM SHALL show a translated "No employees found" message. |
| AC-EL-06 | IF the list request fails, THEN THE SYSTEM SHALL show a translated error message and a Retry button. |

### US-EL-02: Search and filter
**As an** HR user, **I want** to search and filter the list, **so that** I don't have to page through everyone.

| ID | Acceptance criterion |
|----|----------------------|
| AC-EL-07 | WHEN the user types in the search box, THE SYSTEM SHALL wait 300 ms after the last keystroke, then return employees whose name or code contains the text, ignoring case. |
| AC-EL-08 | WHEN the user picks a department, a branch or both, THE SYSTEM SHALL return only employees matching every selected filter and the search text. |
| AC-EL-09 | WHEN search or a filter changes, THE SYSTEM SHALL go back to the first page. |
| AC-EL-10 | WHEN the user clicks Clear, THE SYSTEM SHALL reset search and filters and reload the list. |
| AC-EL-11 | WHEN the page opens, THE SYSTEM SHALL fill the department and branch filters with the values that exist in the employee data. |

### US-EL-03: View employee details from the Employee List
**As an** HR user, **I want** to open an employee's details by picking them from the Employee List, **so that** I can check their records without leaving the employee-management area.

| ID | Acceptance criterion |
|----|----------------------|
| AC-EL-12 | WHEN an HR user selects View from a row menu or activates a row by click or Enter, THE SYSTEM SHALL replace the employee table with that employee's details in the same employee-management area (`/self-service/employees/{employeeId}`) while preserving list state. |
| AC-EL-13 | WHEN an employee is selected, THE SYSTEM SHALL show job information: code, full name, position, department, branch, work email and join date. |
| AC-EL-14 | WHEN the selected employee has a profile, THE SYSTEM SHALL show general information, education and family members as read-only text. |
| AC-EL-15 | WHEN the selected employee has a profile, THE SYSTEM SHALL show its status (`DRAFT` or `SUBMITTED`) and, if present, the supporting document's file name and size with no download link. |
| AC-EL-16 | IF the selected employee has no profile, THEN THE SYSTEM SHALL still show job information, with a translated "No profile details yet" message. |
| AC-EL-17 | IF the selected employee ID does not exist, THEN THE SYSTEM SHALL show a translated "Employee not found" message and an action to return to the Employee List. |
| AC-EL-18 | WHEN the user clicks `Back to Employee List` from the details view, THE SYSTEM SHALL show the list with the same search, filters and page. |
| AC-EL-19 | WHEN the user selects a different employee, THE SYSTEM SHALL clear the previous employee's data before showing the new one. |

### US-EL-04: Restrict access
**As the** bank, **I want** only HR to read other employees' records, **so that** personal data stays private.

| ID | Acceptance criterion |
|----|----------------------|
| AC-EL-20 | IF a request to an EL endpoint has no token, or an invalid or expired one, THEN THE SYSTEM SHALL return 401. No dev fallback applies to these endpoints, in any profile. |
| AC-EL-21 | IF a valid token lacks the `HR` role, THEN THE SYSTEM SHALL return 403 with no employee data. |
| AC-EL-22 | WHILE the signed-in user is not HR, THE SYSTEM SHALL hide the Employees navigation item, directory table, employee details and CRUD actions. |
| AC-EL-23 | IF a non-HR user enters an EL route directly, THEN THE SYSTEM SHALL redirect to `/self-service/home`. |

### US-EL-05: Manage employees and profiles (HR CRUD)
**As an** HR user, **I want** to add, edit, and delete employees from the directory and edit profiles from Employee Details, **so that** I can maintain employee records in one employee-management area.

| ID | Acceptance criterion |
|----|----------------------|
| AC-EL-24 | WHEN an HR user clicks `+ Add Employee` and submits valid job details, THE SYSTEM SHALL create the employee via `POST /v1/employees` and refresh the directory and filters. |
| AC-EL-25 | WHEN an HR user selects `Edit` from an employee's row menu and saves valid job details, THE SYSTEM SHALL update only the employee's job fields via `PUT /v1/employees/{employeeId}` and refresh the list and selected details. |
| AC-EL-26 | WHEN an HR user selects `Delete` from an employee's row menu and confirms, THE SYSTEM SHALL delete the employee via `DELETE /v1/employees/{employeeId}` and refresh the directory. |
| AC-EL-27 | WHEN an HR user selects `Edit Profile` (or `+ Add Profile`) in the employee details view and saves valid profile details, THE SYSTEM SHALL create or update that employee's profile via `PUT /v1/employees/{employeeId}/profile`. |
| AC-EL-28 | WHEN an HR user opens `/self-service/employees`, THE SYSTEM SHALL show only the employee table (no Employee Details tab), and THE SYSTEM SHALL label the employee's own profile navigation tab `My Profile`; employee details SHALL open only by selecting an employee from the table. |
| AC-EL-29 | WHEN `/self-service/employees` is rendered inside `hrms-host` via Module Federation, THE SYSTEM SHALL render the employee table without dependency-injection errors (each app bundles its own tree-shaken Angular CDK/Material modules cleanly). |
| AC-EL-30 | WHEN an HR user opens `/self-service/employees/{employeeId}`, THE SYSTEM SHALL display the employee's Job Information header (with Edit Job / Delete actions) alongside the two-column collapsible card layout for editing employee info: **General Information** (`Edit General Info` toggle + **Attach Supporting Document** upload dropzone), **Education** (`+ Add New Degree` + per-item Edit/Delete menu), **Family** (`+ Add Family Member` + per-item Edit/Delete menu), and footer actions (`Back to Employee List`, `Save Draft`, `Review and Submit`). |
| AC-EL-31 | WHEN an HR user selects or drops a valid file (`PDF`, `JPG`, or `PNG`, `<= 5 MB`) in the **Attach Supporting Document** area on `/self-service/employees/{employeeId}`, THE SYSTEM SHALL upload and validate it via `POST /v1/employees/{employeeId}/profile/document` (HR-only: `401` unauthenticated, `403` non-HR, `404` unknown employee, `400` invalid file) and display the attached file summary; invalid files SHALL be rejected with a translated error message. |
| AC-EL-32 | WHEN an HR user clicks `Save Draft` or confirms `Review and Submit` on `/self-service/employees/{employeeId}`, THE SYSTEM SHALL persist General Information, Supporting Document, Education, and Family via `PUT /v1/employees/{employeeId}/profile` with `status: "DRAFT"` or `"SUBMITTED"` and show a translated `MatSnackBar` confirmation. |

## 4. Data

### New table: `employees` (migration `V3__employees.sql`)
| Column | Type | Required | Rules |
|--------|------|----------|-------|
| employee_id | VARCHAR(50) | Yes | Primary key. Same value as the login account ID and `employee_profiles.employee_id` |
| employee_code | VARCHAR(20) | Yes | Unique, e.g. `ARDB-0001` |
| full_name | VARCHAR(150) | Yes | |
| position | VARCHAR(100) | Yes | |
| department | VARCHAR(100) | Yes | |
| branch | VARCHAR(100) | Yes | |
| work_email | VARCHAR(150) | Yes | Unique |
| join_date | DATE | Yes | |

### Seed data
- At least 15 employees across 3 or more departments and 2 or more branches.
- `emp-0001`: Sok Dara, `ARDB-0001`, Loan Officer, Credit, Phnom Penh Head Office, `sok.dara@ardb.com.kh`, joined 2021-03-15.
- `hr-0001`: Chan Bopha, with an HR position and department.
- At least one employee without a profile.

## 5. Endpoints
| Method and path | Purpose |
|-----------------|---------|
| `GET /v1/employees?search=&department=&branch=&page=0&size=10` | Paged list |
| `POST /v1/employees` | Create employee job record (HR only) |
| `GET /v1/employees/filters` | Department and branch values |
| `GET /v1/employees/{employeeId}` | Job information plus `profile`, which is `null` if none exists |
| `PUT /v1/employees/{employeeId}` | Update employee job record (HR only) |
| `PUT /v1/employees/{employeeId}/profile` | Create or update employee personal/education/family profile (HR only) |
| `POST /v1/employees/{employeeId}/profile/document` | Upload and validate supporting document (`PDF`/`JPG`/`PNG`, `<= 5 MB`) for an employee's profile (HR only) |
| `DELETE /v1/employees/{employeeId}` | Delete employee and associated profile (HR only) |

- Errors use the existing `ApiError` format.
- `page` starts at 0. `size` above 50 or below 1 returns 400.
- The architect defines the full contract in `api.openapi.yaml`.

## 6. Reuse and constraints
- Reuse the profile response DTO and mapping from `EmployeeProfileService`. A missing profile must not turn into a 404 for an existing employee.
- Do not change the behavior of `/v1/employees/me/profile`.
- Keep employee-directory state separate from the employee's own profile state and keep HR employee details separate from the editable employee self-service `EmployeeProfilePage`.
- Standalone components and Angular Material only, as in `AGENTS.md`.

## 7. Non-functional
- All text uses ngx-translate keys in both `en.json` and `km.json`.
- Use Angular Material and shared HRMS UI tokens for the tabs, table, row menu, details, and forms; the table works with a keyboard and scrolls sideways on narrow screens.
- The list responds within 1 second for 1,000 employees on a local setup.
- Personal data is not written to application logs or `localStorage`.
- Every acceptance criterion has at least one test that names its ID.

## 8. Out of scope
- Bulk importing employees from CSV/Excel.
- Approving or rejecting submitted profiles workflow notifications.
- Exporting to Excel or PDF.
- Downloading documents.
- Manager or team views.
- Syncing with host login accounts.
- Changing employee list columns to personal-profile fields or changing the approved API contract.
- Embedding the employee directory on Dashboard.

## 9. Open questions
- [x] Should HR see every employee, or only those in their own branch? **Resolved:** Every employee across all ARDB branches.
- [x] Should HR see `DRAFT` profile data, which the employee hasn't submitted? **Resolved:** Yes, show both `DRAFT` and `SUBMITTED` profiles along with their status badge.
- [x] How should HR features be tested on port 4203, where there is no login? **Resolved:** Live HR flows are tested through `hrms-host` (`:4200` login as `chan.bopha`) plus Karma/Jasmine and MockMvc automated tests; `:4203` remains unauthenticated with no backend dev fallback per `AC-EL-20..23`.
- [x] Which list columns should the redesigned table use? **Resolved by requester:** Keep the existing employee job-summary columns; do not change the API contract.
- [x] How should View open employee details? **Resolved by requester (revised 2026-12-25):** No tabs. Row click / View replaces the table with the details view in place, with a `Back to Employee List` button.
- [x] What should View, Edit, and Delete do? **Resolved by requester:** View is read-only; Edit changes job fields only; Delete requires confirmation. Profile data remains editable in Employee Details.
- [x] What should Employee Details show before a row is selected? **Resolved by requester (revised 2026-12-25):** Not applicable; details are only reachable by selecting a row.
- [x] What happens to the top-level `Employee Details` (`/self-service/profile`) tab? **Resolved by requester:** Rename to `My Profile` and keep it for everyone.
- [x] Where should the employee area live? **Resolved by requester:** On `/self-service/employees`; the employee directory is removed from Dashboard.