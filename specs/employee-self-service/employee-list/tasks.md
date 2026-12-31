# Tasks - Consolidated Employee List and Details

- **Status:** Approved
- **Design:** ./design.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **Author:** planner-agent · **Reviewer:** <you>

Legend: `[ ]` todo · `[~]` in progress · `[x]` verified PASS
Parallel group: tasks in the same group may run in parallel only when they touch different
apps/repos.

| Done | ID | Title | Repo | Files (only these may change) | Covers ACs | Depends on | Group |
|------|----|-------|------|-------------------------------|------------|------------|-------|
| [x] | T-EL-01 | Verifying existing HR API authorization | `hrms-ess-backend` | None (verification only) | AC-EL-20, AC-EL-21 | — | A |
| [x] | T-EL-02 | Preserving employee directory state across tab routes and deletion | `employee-self-service-app` | `src/app/self-service/pages/employees/store/employee-directory.actions.ts`, `src/app/self-service/pages/employees/store/employee-directory.reducer.ts`, `src/app/self-service/pages/employees/store/employee-directory.effects.ts`, `src/app/self-service/pages/employees/store/employee-directory.effects.spec.ts` | AC-EL-18, AC-EL-19, AC-EL-26 | — | A |
| [x] | T-EL-03 | Updating employee list table and row actions | `employee-self-service-app` | `src/app/self-service/pages/employees/employee-list.page.ts`, `src/app/self-service/pages/employees/employee-list.page.html`, `src/app/self-service/pages/employees/employee-list.page.scss`, `src/app/self-service/pages/employees/employee-list.page.spec.ts` | AC-EL-01, AC-EL-02, AC-EL-03, AC-EL-04, AC-EL-05, AC-EL-06, AC-EL-07, AC-EL-08, AC-EL-09, AC-EL-10, AC-EL-11, AC-EL-12, AC-EL-24, AC-EL-25, AC-EL-26 | T-EL-02 | B |
| [x] | T-EL-04 | Embedding employee details in the tabbed area | `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.ts`, `src/app/self-service/pages/employees/employee-detail.page.html`, `src/app/self-service/pages/employees/employee-detail.page.scss`, `src/app/self-service/pages/employees/employee-detail.page.spec.ts` | AC-EL-13, AC-EL-14, AC-EL-15, AC-EL-16, AC-EL-17, AC-EL-19, AC-EL-27 | T-EL-02 | C |
| [x] | T-EL-05 | Creating employee management tabs and routes | `employee-self-service-app` | `src/app/self-service/pages/employees/employee-management.page.ts`, `src/app/self-service/pages/employees/employee-management.page.spec.ts`, `src/app/self-service/pages/dashboard/dashboard.page.ts`, `src/app/self-service/self-service.routes.ts`, `src/app/self-service/self-service.routes.spec.ts` | AC-EL-12, AC-EL-18, AC-EL-22, AC-EL-23, AC-EL-28 | T-EL-03, T-EL-04 | D |
| [x] | T-EL-06 | Adding bilingual employee tab labels and prompt | `employee-self-service-app` | `public/assets/i18n/en.json`, `public/assets/i18n/km.json` | AC-EL-01, AC-EL-12, AC-EL-28 | T-EL-05 | E |
| [x] | T-EL-07 | Enforcing HR-only profile mutations and adding HR document upload endpoint | `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileController.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileService.java`, `src/main/java/kh/com/ardb/hrms/ess/employee/EmployeeDirectoryController.java`, `src/main/java/kh/com/ardb/hrms/ess/employee/EmployeeDirectoryService.java`, `src/test/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileControllerTest.java`, `src/test/java/kh/com/ardb/hrms/ess/employee/EmployeeDirectoryControllerTest.java` | AC-EP-16, AC-EL-31 | — | F |
| [x] | T-EL-08 | Making My Profile read-only for all users | `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile.page.ts`, `src/app/self-service/pages/profile/employee-profile.page.html`, `src/app/self-service/pages/profile/employee-profile.page.scss`, `src/app/self-service/pages/profile/employee-profile.page.spec.ts` | AC-EP-15 | — | F |
| [x] | T-EL-09 | Adding HR supporting document upload to employee directory store and API service | `employee-self-service-app` | `src/app/self-service/pages/employees/employee-directory-api.service.ts`, `src/app/self-service/pages/employees/store/employee-directory.actions.ts`, `src/app/self-service/pages/employees/store/employee-directory.reducer.ts`, `src/app/self-service/pages/employees/store/employee-directory.effects.ts`, `src/app/self-service/pages/employees/store/employee-directory.effects.spec.ts` | AC-EL-31 | T-EL-07 | G |
| [x] | T-EL-10 | Upgrading HR Employee Detail to the two-column collapsible card edit screen | `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.ts`, `src/app/self-service/pages/employees/employee-detail.page.html`, `src/app/self-service/pages/employees/employee-detail.page.scss`, `src/app/self-service/pages/employees/employee-detail.page.spec.ts` | AC-EL-30, AC-EL-31, AC-EL-32 | T-EL-09 | H |
| [x] | T-EL-11 | Updating bilingual i18n keys for read-only My Profile and HR edit screen | `employee-self-service-app` | `public/assets/i18n/en.json`, `public/assets/i18n/km.json` | AC-EP-15, AC-EL-30, AC-EL-31, AC-EL-32 | T-EL-08, T-EL-10 | I |

## Task details

### T-EL-01 — Verifying existing HR API authorization
- **Repo:** `app/hrms-ess-backend`
- **Files:** None; verification only. Do not modify backend files under this UI redesign.
- **Covers:** `AC-EL-20`, `AC-EL-21`
- **Steps:**
  1. Run the existing ESS backend verification suite.
  2. Confirm `EmployeeDirectoryControllerTest` contains passing tests named with `AC-EL-20` and `AC-EL-21`.
- **Tests required:** Existing MockMvc tests for missing/invalid/expired tokens and valid tokens without the HR role.
- **Done when:** `.\mvnw.cmd verify` passes in `app/hrms-ess-backend`; no source files are changed.

### T-EL-02 — Preserving employee directory state across tab routes and deletion
- **Repo:** `app/employee-self-service-app`
- **Files:**
  - `src/app/self-service/pages/employees/store/employee-directory.actions.ts`
  - `src/app/self-service/pages/employees/store/employee-directory.reducer.ts`
  - `src/app/self-service/pages/employees/store/employee-directory.effects.ts`
  - `src/app/self-service/pages/employees/store/employee-directory.effects.spec.ts`
- **Covers:** `AC-EL-18`, `AC-EL-19`, `AC-EL-26`
- **Steps:**
  1. Keep search, filters, page, and page size in the route-scoped `employeeDirectoryFeature` while the Employees and Employee Details routes change.
  2. Clear the selected employee before loading another employee and clear it after deleting that employee.
  3. Remove post-delete navigation to Dashboard; when deletion is initiated from Employee Details, return to `/self-service/employees`.
- **Tests required:** Tests named with `AC-EL-18`, `AC-EL-19`, and `AC-EL-26` covering list context, stale detail clearing, and deletion refresh/return behavior.
- **Done when:** `npm run build` and `npm test` pass in `app/employee-self-service-app`.

### T-EL-03 — Updating employee list table and row actions
- **Repo:** `app/employee-self-service-app`
- **Files:**
  - `src/app/self-service/pages/employees/employee-list.page.ts`
  - `src/app/self-service/pages/employees/employee-list.page.html`
  - `src/app/self-service/pages/employees/employee-list.page.scss`
  - `src/app/self-service/pages/employees/employee-list.page.spec.ts`
- **Covers:** `AC-EL-01` through `AC-EL-12`, `AC-EL-24`, `AC-EL-25`, `AC-EL-26`
- **Steps:**
  1. Keep the existing employee-code, full-name, position, department, and branch columns; update the Material table layout to match the supplied reference while using shared HRMS tokens.
  2. Keep search, department/branch filters, loading/error/empty states, and pagination.
  3. Keep only View, job-field Edit, and Delete in the row menu. View opens the selected employee's detail route; Edit uses `EmployeeJobDialogComponent`; Delete uses the confirmation dialog.
  4. Remove the list-level Edit Profile action; profile editing remains in Employee Details.
- **Tests required:** Update/add tests named with every linked AC ID, including table columns, paging/filter behavior, row View navigation, job-only Edit, and confirmed Delete.
- **Done when:** `npm run build` and `npm test` pass in `app/employee-self-service-app`.

### T-EL-04 — Embedding employee details in the tabbed area
- **Repo:** `app/employee-self-service-app`
- **Files:**
  - `src/app/self-service/pages/employees/employee-detail.page.ts`
  - `src/app/self-service/pages/employees/employee-detail.page.html`
  - `src/app/self-service/pages/employees/employee-detail.page.scss`
  - `src/app/self-service/pages/employees/employee-detail.page.spec.ts`
- **Covers:** `AC-EL-13`, `AC-EL-14`, `AC-EL-15`, `AC-EL-16`, `AC-EL-17`, `AC-EL-19`, `AC-EL-27`
- **Steps:**
  1. Render selected details from the feature store rather than as an independent page; keep read-only job/profile display and profile edit/add controls.
  2. Show the translated prompt when no employee is selected, and keep not-found/error/retry states within the Employee Details tab.
  3. Return to the Employees tab after Back or a confirmed deletion; do not navigate to Dashboard.
- **Tests required:** Tests named with each linked AC ID for job fields, profile/no-profile data, not-found, stale detail clearing, empty selection, and profile upsert.
- **Done when:** `npm run build` and `npm test` pass in `app/employee-self-service-app`.

### T-EL-05 — Creating employee management tabs and routes
- **Repo:** `app/employee-self-service-app`
- **Files:**
  - `src/app/self-service/pages/employees/employee-management.page.ts`
  - `src/app/self-service/pages/employees/employee-management.page.spec.ts`
  - `src/app/self-service/pages/dashboard/dashboard.page.ts`
  - `src/app/self-service/self-service.routes.ts`
  - `src/app/self-service/self-service.routes.spec.ts`
- **Covers:** `AC-EL-12`, `AC-EL-18`, `AC-EL-22`, `AC-EL-23`, `AC-EL-28`
- **Steps:**
  1. Create a Material tab host with Employees and Employee Details tabs, hosting the existing list and details components and preserving tab content.
  2. Register `/self-service/employees` and `/self-service/employees/:employeeId` to load the same guarded management component; provide NgRx state/effects at their shared parent.
  3. Derive the active tab and selected employee from the route parameter; switching back to Employees returns to the base route without losing list state.
  4. Remove the employee directory from Dashboard.
- **Tests required:** Tests named with each linked AC ID for tab labels/selection, route guard and same-component routing, list-state preservation, and Dashboard no longer embedding the directory.
- **Done when:** `npm run build` and `npm test` pass in `app/employee-self-service-app`.

### T-EL-06 — Adding bilingual employee tab labels and prompt
- **Repo:** `app/employee-self-service-app`
- **Files:**
  - `public/assets/i18n/en.json`
  - `public/assets/i18n/km.json`
- **Covers:** `AC-EL-01`, `AC-EL-12`, `AC-EL-28`
- **Steps:**
  1. Add the Employees tab, Employee Details tab, no-selection prompt, and row-menu Edit labels in both languages.
  2. Keep key parity between `en.json` and `km.json`; reuse existing labels where they match the requested UI.
- **Tests required:** Existing/new tab tests must assert translated keys are used; verify both language files contain matching keys.
- **Done when:** `npm run build` and `npm test` pass in `app/employee-self-service-app`, and translation key parity is confirmed.
