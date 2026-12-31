# Design - Consolidated Employee List and Details

- **Status:** Approved
- **Requirements:** ./requirements.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **UI references:** user-provided employee table and tab screenshots; ../../../docs/ui-design-system.md
- **Author:** architect-agent · **Approver:** <you>

## 1. Overview
The HR-only employee-management area is available at `/self-service/employees`. It shows
the employee table only. Employee details are reachable **only from that table**: row click,
Enter, or `⋮ → View` navigates to `/self-service/employees/:employeeId`, which loads the same
`EmployeeManagementPage`; the page swaps the table for `EmployeeDetailPage` in place, with a
`Back to Employee List` action. There are no `Employees` / `Employee Details` tabs. The
existing job-summary columns, filters, pagination, CRUD behavior, and HR profile editing are
preserved, and the employee's own profile tab (`ESS.NAV.PROFILE`) is relabelled `My Profile`.

Returning to the list navigates to `/self-service/employees` without resetting the
route-scoped NgRx list state.

> **Change 2026-12-25 (approved by requester):** tabs removed; `My Profile` rename; federated
> blank-page fix (§6). Root cause of the blank page: `shareAll` shares only public entry points,
> so `@angular/cdk/collections` (loaded by the host) and `@angular/cdk/table` (loaded by the
> remote) each bundled a private copy of `fesm2022/recycle-view-repeater-strategy.mjs`, giving
> two `_VIEW_REPEATER_STRATEGY` tokens and `NG0201: No provider found for InjectionToken
> _ViewRepeater` when `MatTable` was created, which aborted route activation.

No backend behavior or OpenAPI data shape changes are needed. The table continues to use
`EmployeeSummaryDto`; personal, education, and family data is fetched only for the selected
employee using the existing detail endpoint.

### Acceptance-criteria traceability
| AC | Design element |
|----|----------------|
| `AC-EL-01` | `/self-service/employees` route, `EmployeeManagementPage`, and `EmployeeListPage` table with job fields and View/Edit/Delete row menu; `GET /v1/employees`. |
| `AC-EL-02` | `EmployeeDirectoryService.listEmployees` default page/size, ascending employee-code sort, and `EmployeePageResponse`. |
| `AC-EL-03` | `MatPaginator` dispatches `setPage`; `loadList$` calls `listEmployees`. |
| `AC-EL-04` | `EmployeeListPage` progress bar bound to `selectListLoading`. |
| `AC-EL-05` | `EmployeeListPage` translated empty state when the successful result has no items. |
| `AC-EL-06` | `loadListFailure` provides the translated error and Retry action. |
| `AC-EL-07` | Search input dispatches `setSearch`; `searchChanged$` debounces 300 ms before loading. |
| `AC-EL-08` | Department and branch selectors update filters; backend combines both with search. |
| `AC-EL-09` | Reducer resets page to zero on search and filter changes. |
| `AC-EL-10` | Clear action resets search, filters, and page, then reloads the list. |
| `AC-EL-11` | `loadFilters$` fetches distinct department and branch choices. |
| `AC-EL-12` | Row activation or View navigates to `/self-service/employees/:employeeId`; `EmployeeManagementPage` swaps the table for `EmployeeDetailPage` and loads the employee. |
| `AC-EL-13` | `EmployeeDetailPage` shows job fields from `EmployeeDetailResponse`. |
| `AC-EL-14` | `EmployeeDetailPage` shows profile general, education, and family data read-only by default. |
| `AC-EL-15` | Detail view shows profile status and supporting document name/size without a download action. |
| `AC-EL-16` | Detail view keeps job fields visible and shows the no-profile message when `profile` is null. |
| `AC-EL-17` | Detail endpoint 404 maps to the translated not-found state and a return-to-list action. |
| `AC-EL-18` | `Back to Employee List` navigates to the base route; route-scoped search, filters, page, and page size are preserved. |
| `AC-EL-19` | Detail-load reducer clears the previous employee before loading another. |
| `AC-EL-20` | `JwtEmployeeResolver.requireHrRole` rejects missing, invalid, or expired tokens with 401 and never uses a dev fallback. |
| `AC-EL-21` | `JwtEmployeeResolver.requireHrRole` rejects valid tokens without the HR role with 403. |
| `AC-EL-22` | `EssLayoutComponent` hides the Employees navigation item for non-HR users; route guard prevents access to the employee area. Dashboard does not embed the employee list. |
| `AC-EL-23` | `hrRoleGuard` protects the `/employees` parent route and its `:employeeId` child route. |
| `AC-EL-24` | Add Employee opens `EmployeeJobDialogComponent`; create effect calls `POST /v1/employees` and refreshes list/filters. |
| `AC-EL-25` | Row-menu Edit opens the job-only edit form; update effect calls `PUT /v1/employees/{employeeId}` and updates selected details/list. |
| `AC-EL-26` | Row-menu Delete opens `ConfirmDeleteDialogComponent`; confirmed delete calls `DELETE /v1/employees/{employeeId}` and refreshes the list. |
| `AC-EL-27` | Employee Details retains profile edit/add controls; upsert effect calls `PUT /v1/employees/{employeeId}/profile`. |
| `AC-EL-28` | `EmployeeManagementPage` renders only the table at the base route (no tabs); `ESS.NAV.PROFILE` reads `My Profile` / `ប្រវត្តិរូបរបស់ខ្ញុំ`. |
| `AC-EL-29` | All three `webpack.config.js` files skip `@angular/cdk` and `@angular/material` from `shareAll`, avoiding both `NG0201` duplicate private tokens and Webpack chunk-graph OOM. |
| `AC-EL-30` | `EmployeeDetailPage` renders Job Information header + the two-column collapsible card edit layout (General Information with `Edit General Info` toggle + Supporting Document dropzone, Education with `+ Add New Degree` + Edit/Delete menu, Family with `+ Add Family Member` + Edit/Delete menu, `Save Draft` + `Review and Submit`). |
| `AC-EL-31` | `EmployeeDirectoryApiService.uploadEmployeeDocument` + `EmployeeDirectoryActions.uploadDocument` + `POST /v1/employees/{employeeId}/profile/document` (HR-only). |
| `AC-EL-32` | `EmployeeDetailPage` `Save Draft` / `Review and Submit` (via `ReviewSubmitDialogComponent`) dispatch `upsertProfile` -> `PUT /v1/employees/{employeeId}/profile` with `DRAFT`/`SUBMITTED` and `MatSnackBar` feedback. |
| `AC-EP-15` | `EmployeeProfilePage` (`/self-service/profile`) renders strictly read-only General Information, Supporting Document metadata, Education, and Family cards with no edit/upload/save/submit controls. |
| `AC-EP-16` | `EmployeeProfileController` enforces `jwtResolver.requireHrRole` on `PUT /v1/employees/me/profile` and `POST /v1/employees/me/profile/document` (`401`/`403`). |

## 2. Routes and components (Angular 20 standalone)
| Route (under `/self-service`) | Component | Guard / permission | Lazy? |
|-------------------------------|-----------|--------------------|-------|
| `employees` | Parent route group with `hrRoleGuard`, `employeeDirectoryFeature`, and `EmployeeDirectoryEffects`; child `''` loads `EmployeeManagementPage` (table view). | Host `authGuard` and ESS HR guard. | Yes |
| `employees/:employeeId` | Loads the same `EmployeeManagementPage`; the route parameter switches it to the details view and loads that employee. | Inherits parent HR guard. | Yes |

`EmployeeManagementPage` renders `EmployeeListPage` when no `employeeId` route parameter is
present, otherwise `EmployeeDetailPage`. There is no tab group and no unselected-detail
prompt. `EmployeeDetailPage`'s Back action (`Back to Employee List`) returns to the base
route; the list state remains in the parent route provider.

`EmployeeListPage` row activation and its View action use the same detail URL. Its Edit
action opens the existing job-only dialog, and Delete uses the existing confirmation dialog.
Remove the list-level Edit Profile action; profile editing remains in Employee Details.
`EmployeeDetailPage` remains read-only by default and retains profile editing, job editing,
and deletion actions. Its Back action returns to the Employees tab.

Remove `EmployeeListPage` from `DashboardPage`. Keep the HR-only Employees link in
`EssLayoutComponent`; no host shell route, menu, or manifest changes are needed.

## 3. NgRx
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `employeeDirectory` (`employeeDirectoryFeature`) | Register at the `employees` parent route so both base and selected-employee child routes share list state. |
| State shape | `EmployeeDirectoryState` | Preserve list/filter/pagination fields and `selectedEmployee`, detail loading/error, and mutation state. Tab selection is derived from the optional `employeeId` route parameter; do not duplicate route state in NgRx. |
| Actions | `EmployeeDirectoryActions` | Keep `enterList`, list/filter actions, `loadDetail`, mutation actions and results. Row View continues to navigate to the detail URL; tab selection follows route state. |
| Effects | `EmployeeDirectoryEffects` | Existing search/filter/list/detail/create/update/profile/delete effects and feedback. Keep API calls through `EmployeeDirectoryApiService`; remove post-delete navigation to Dashboard and return to `/self-service/employees` when deletion originated from details. |
| Reducer | `employeeDirectoryFeature` | Preserve filters and pagination across tab/child-route navigation; clear selected employee at the start of each `loadDetail`; clear deleted selection and refresh list after mutations. |
| Selectors | Generated feature selectors plus `selectIsHrUser` | Use existing selectors for list/detail state and shared host authentication for HR visibility. |

No feature state is kept in a service. `EmployeeManagementPage` may keep only transient
selected-tab presentation state; route parameters select details for direct links.

## 4. Services
| Service | Method | HTTP | Endpoint | Maps to AC |
|---------|--------|------|----------|------------|
| `EmployeeDirectoryApiService` | `listEmployees(query)` | GET | `/v1/employees` | `AC-EL-01..03`, `AC-EL-07..08` |
| `EmployeeDirectoryApiService` | `getFilters()` | GET | `/v1/employees/filters` | `AC-EL-11` |
| `EmployeeDirectoryApiService` | `getEmployeeDetail(employeeId)` | GET | `/v1/employees/{employeeId}` | `AC-EL-12..17` |
| `EmployeeDirectoryApiService` | `createEmployee(request)` | POST | `/v1/employees` | `AC-EL-24` |
| `EmployeeDirectoryApiService` | `updateEmployee(employeeId, request)` | PUT | `/v1/employees/{employeeId}` | `AC-EL-25` |
| `EmployeeDirectoryApiService` | `upsertEmployeeProfile(employeeId, request)` | PUT | `/v1/employees/{employeeId}/profile` | `AC-EL-27`, `AC-EL-32` |
| `EmployeeDirectoryApiService` | `uploadEmployeeDocument(employeeId, file)` | POST | `/v1/employees/{employeeId}/profile/document` | `AC-EL-31` |
| `EmployeeDirectoryApiService` | `deleteEmployee(employeeId)` | DELETE | `/v1/employees/{employeeId}` | `AC-EL-26` |

Mock-to-API behavior is unchanged: employee management uses `EmployeeDirectoryApiService`;
the employee profile displayed in details is returned by the existing detail endpoint.

## 5. Permissions
| Permission / role | Where checked | Granted to |
|-------------------|---------------|------------|
| Authenticated host session | `authGuard` on host `/self-service` route | Authenticated users |
| Role `HR` for employee management | `selectIsHrUser` hides Employees nav item; `hrRoleGuard` on `/employees` parent | HR only |
| Valid bearer token | `JwtEmployeeResolver.requireHrRole` on every EL endpoint | Authenticated HR user |
| Role `HR` for backend data | `JwtEmployeeResolver.requireHrRole` returns 403 when role absent | HR only |

## 6. Module Federation (`webpack.config.js`)
- **Exposes changes:** None. Keep `./SelfServiceModule` and `./AuthService` unchanged.
- **Shared dependencies (changed 2026-12-25):** In both `app/hrms-host/webpack.config.js` and
  `app/employee-self-service-app/webpack.config.js`, add a `shareFesmChunks(pkg)` helper that
  shares every `node_modules/<pkg>/fesm2022/*.mjs` file for `@angular/cdk` and
  `@angular/material` with `singleton: true`, `strictVersion: true`, the installed version, and a
  stable `shareKey` (the public entry name for public files, `<pkg>/fesm2022/<file>` for private
  chunks). No new packages; existing `shareAll` entries are unchanged.
- **Host changes:** `webpack.config.js` only (above). No routes, menu, or manifest changes.

## 7. i18n keys
Use the keys in both `app/employee-self-service-app/public/assets/i18n/en.json` and
`km.json`. Existing list/detail/action keys are reused unless noted.

| Key | English | Khmer | Change |
|-----|---------|-------|--------|
| `ESS.NAV.EMPLOYEES` | Employees | បញ្ជីបុគ្គលិក | Existing HR-only shell link |
| `ESS.NAV.PROFILE` | My Profile | ប្រវត្តិរូបរបស់ខ្ញុំ | Change (was "Employee Details") |
| `EL.DETAIL.BACK` | Back to Employee List | ត្រឡប់ទៅបញ្ជីបុគ្គលិក | Change |
| `EL.TABS.*`, `EL.DETAIL.SELECT_EMPLOYEE` | — | — | Remove (tabs and prompt no longer exist) |
| `EL.ACTIONS.EDIT` | Edit | កែប្រែ | Add for the row menu |
| `EL.ACTIONS.VIEW` | View | មើលព័ត៌មានលម្អិត | Update English label from the current `View Details` if used for the row menu |
| `EL.ACTIONS.DELETE` | Delete | លុបបុគ្គលិក | Existing |
| `EL.LIST.*`, `EL.COL.*`, `EL.DETAIL.*`, `EL.FEEDBACK.*`, `EL.STATUS.*` | Existing English strings | Existing Khmer strings | Reuse |

## 8. Backend (Spring Boot - `hrms-ess-backend`)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|
| `GET /v1/employees` | `EmployeeDirectoryController` | `EmployeeDirectoryService.listEmployees` + `JwtEmployeeResolver.requireHrRole` | `Employee` / `employees` |
| `GET /v1/employees/filters` | `EmployeeDirectoryController` | `EmployeeDirectoryService.getFilters` + `JwtEmployeeResolver.requireHrRole` | `Employee` / `employees` |
| `GET /v1/employees/{employeeId}` | `EmployeeDirectoryController` | `EmployeeDirectoryService.getEmployeeDetail` + `EmployeeProfileService.findProfile` + HR check | `Employee` / `employees`, optional profile tables |
| `POST /v1/employees` | `EmployeeDirectoryController` | `EmployeeDirectoryService.createEmployee` + HR check | `Employee` / `employees` |
| `PUT /v1/employees/{employeeId}` | `EmployeeDirectoryController` | `EmployeeDirectoryService.updateEmployee` + HR check | `Employee` / `employees` |
| `PUT /v1/employees/{employeeId}/profile` | `EmployeeDirectoryController` | `EmployeeDirectoryService.upsertEmployeeProfile` + HR check | Profile tables |
| `POST /v1/employees/{employeeId}/profile/document` | `EmployeeDirectoryController` | `EmployeeDirectoryService.uploadEmployeeDocument` + `EmployeeProfileService.attachOrValidateSupportingDocument` + HR check | Profile tables |
| `PUT /v1/employees/me/profile` | `EmployeeProfileController` | `JwtEmployeeResolver.requireHrRole` + `EmployeeProfileService.saveProfile` | Profile tables (`AC-EP-16`) |
| `POST /v1/employees/me/profile/document` | `EmployeeProfileController` | `JwtEmployeeResolver.requireHrRole` + `EmployeeProfileService.attachSupportingDocument` | Profile tables (`AC-EP-16`) |
| `DELETE /v1/employees/{employeeId}` | `EmployeeDirectoryController` | `EmployeeDirectoryService.deleteEmployee` + HR check | Employee and associated profile tables |

The endpoint paths, request/response schemas, security rules, and server behavior do not
change. The OpenAPI artifact remains the contract; its status is `In Review` only because
the design is being reviewed, not because the API shape is changing.

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-management.page.ts` | Create: two-tab parent with route-driven detail selection |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-management.page.spec.ts` | Create: `AC-EL-12`, `AC-EL-18`, `AC-EL-28` tab and route behavior |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-list.page.ts` | Change: view behavior and row menu actions |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-list.page.html` | Change: screenshot-inspired table and View/Edit/Delete menu |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-list.page.scss` | Change: responsive layout with shared tokens |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-list.page.spec.ts` | Change: row View routing, job-only Edit, Delete, and list ACs |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.ts` | Change: tab-hosted details, prompt, return-to-list behavior |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.html` | Change: empty selection prompt and tab-compatible detail actions |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.scss` | Change: align detail surface with HRMS tokens |
| `employee-self-service-app` | `src/app/self-service/pages/employees/employee-detail.page.spec.ts` | Change: selection, empty, not-found, and details ACs |
| `employee-self-service-app` | `src/app/self-service/pages/dashboard/dashboard.page.ts` | Change: remove embedded employee list |
| `employee-self-service-app` | `src/app/self-service/pages/employees/store/employee-directory.actions.ts` | Change if needed for returning to list after deletion |
| `employee-self-service-app` | `src/app/self-service/pages/employees/store/employee-directory.reducer.ts` | Change: preserve context and clear deleted selection |
| `employee-self-service-app` | `src/app/self-service/pages/employees/store/employee-directory.effects.ts` | Change: remove Dashboard navigation after delete |
| `employee-self-service-app` | `src/app/self-service/pages/employees/store/employee-directory.effects.spec.ts` | Change: verify delete/tab navigation and refresh behavior |
| `employee-self-service-app` | `src/app/self-service/self-service.routes.ts` | Change: guarded employees parent with both paths loading `EmployeeManagementPage` |
| `employee-self-service-app` | `src/app/self-service/self-service.routes.spec.ts` | Change: route guard/providers and no Dashboard directory embedding |
| `employee-self-service-app` | `public/assets/i18n/en.json` | Change: add tab/prompt/Edit labels |
| `employee-self-service-app` | `public/assets/i18n/km.json` | Change: add tab/prompt/Edit labels |

No backend source, host source, environment, API schema, or Module Federation expose changes
are required.

## 10. Risks and open questions
- Existing `/self-service/employees/:employeeId` links must load the same tabbed component,
  not a separate detail screen.
- The directory is no longer on Dashboard; the HR-only Employees navigation item is the
  entry point.
- No open questions remain from the requirements. Ready for human review and approval before
  Phase 3 (planner updates `tasks.md`).
