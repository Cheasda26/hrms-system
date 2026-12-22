# Verification — Employee Profile (Employee Details)

- **Verifier:** verifier-agent · **Date:** 2026-12-21
- **Commit / branch:**
  - `app/hrms-ess-backend`: branch `feat/ep-employee-profile` (`a0f1cbc`)
  - `app/employee-self-service-app`: branch `feat/ep-employee-profile` (`d73a8e5`..`9ea2042`)

## Build & test
| App / Service | Build (`ng build` / `mvnw package`) | Test (`ng test` / `mvnw verify`) |
|---------------|-------------------------------------|----------------------------------|
| `app/employee-self-service-app` | **PASS** (`remoteEntry.js` federated bundle + lazy `employee-profile-page` chunk generated, zero style budget warnings, exit `0`) | **PASS** (`22 / 22` headless Karma/Jasmine specs) |
| `app/hrms-ess-backend` | **PASS** (Java 25 compile + Spring Boot 4.2 repackage, exit `0`) | **PASS** (`10 / 10` JUnit 5 + MockMvc + Flyway H2 PostgreSQL-mode tests) |

## Acceptance criteria
| AC | Test(s) | Result | Notes |
|----|---------|--------|-------|
| `AC-EP-01` | `EmployeeProfileControllerTest.AC_EP_01_AC_EP_02_shouldReturnSeededProfile` & `AC_EP_01_shouldReturn401ForInvalidToken`, `employee-profile.effects.spec.ts` (`AC-EP-01`), `employee-profile.page.spec.ts` (`AC-EP-01`), `self-service.routes.spec.ts` (`AC-EP-01`) | **PASS** | `/self-service/profile` route & `EssLayoutComponent` tab dispatch `EmployeeProfileActions.load()` → `GET /v1/employees/me/profile` and hydrate form + lists |
| `AC-EP-02` | `EmployeeProfileControllerTest.AC_EP_01_AC_EP_02_shouldReturnSeededProfile` | **PASS** | `V2__employee_profiles.sql` seeds profile, education, and family records for `emp-0001` (`sok.dara`) and `hr-0001` (`chan.bopha`) |
| `AC-EP-03` | `EmployeeProfileControllerTest.AC_EP_03_shouldRejectInvalidEmail`, `employee-profile.page.spec.ts` (`AC-EP-03`) | **PASS** | Blocks invalid email / missing required fields with translated `<mat-error>` messages + backend `400 VALIDATION_ERROR` |
| `AC-EP-04` | `EmployeeProfileControllerTest.AC_EP_04_shouldAcceptPdf`, `employee-profile.effects.spec.ts` (`AC-EP-04`), `employee-profile.page.spec.ts` (`AC-EP-04`) | **PASS** | Accepts `PDF`, `JPG`, or `PNG` ≤ `5 MB` via file picker or drag-and-drop and renders attached `MatChip` summary |
| `AC-EP-05` | `EmployeeProfileControllerTest.AC_EP_05_shouldRejectInvalidDocuments`, `employee-profile.effects.spec.ts` (`AC-EP-05`), `employee-profile.page.spec.ts` (`AC-EP-05`) | **PASS** | Rejects unsupported types and files > `5 MB` with translated `<mat-error>` / `MatSnackBar` (`--hrms-status-error`) + backend `400 INVALID_DOCUMENT` |
| `AC-EP-06` | `employee-profile.page.spec.ts` (`AC-EP-06`) | **PASS** | Renders Education `MatExpansionPanel` cards with `#006837` `mat-card-avatar` `degreeCode` badge, title, major, institution, and graduation date |
| `AC-EP-07` | `EmployeeProfileControllerTest.AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections`, `employee-profile.effects.spec.ts` (`AC-EP-07`), `employee-profile.page.spec.ts` (`AC-EP-07`) | **PASS** | `+ Add New Degree` opens `EducationDialogComponent` (`MatDialog`) and dispatches `addEducation` |
| `AC-EP-08` | `EmployeeProfileControllerTest.AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections`, `employee-profile.effects.spec.ts` (`AC-EP-08`), `employee-profile.page.spec.ts` (`AC-EP-08`) | **PASS** | Edit/Delete `button[mat-icon-button]` updates via `EducationDialogComponent` or removes degree from NgRx state |
| `AC-EP-09` | `employee-profile.page.spec.ts` (`AC-EP-09`) | **PASS** | Renders Family `MatExpansionPanel` cards with initials `mat-card-avatar`, `fullName`, translated `MatChip` relationship badge, formatted DOB, and phone |
| `AC-EP-10` | `EmployeeProfileControllerTest.AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections`, `employee-profile.effects.spec.ts` (`AC-EP-10`), `employee-profile.page.spec.ts` (`AC-EP-10`) | **PASS** | `+ Add Family Member` opens `FamilyMemberDialogComponent` (`MatSelect` + `MatDatepicker`) and dispatches `addFamilyMember` |
| `AC-EP-11` | `EmployeeProfileControllerTest.AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections`, `employee-profile.effects.spec.ts` (`AC-EP-11`), `employee-profile.page.spec.ts` (`AC-EP-11`) | **PASS** | Edit/Delete `button[mat-icon-button]` updates via `FamilyMemberDialogComponent` or removes family member from NgRx state |
| `AC-EP-12` | `EmployeeProfileControllerTest.AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections`, `employee-profile.effects.spec.ts` (`AC-EP-12`), `employee-profile.page.spec.ts` (`AC-EP-12`) | **PASS** | `Save Draft` sends `PUT /v1/employees/me/profile` with `status: "DRAFT"` and shows translated `MatSnackBar` notification |
| `AC-EP-13` | `EmployeeProfileControllerTest.AC_EP_13_shouldSaveSubmitted`, `employee-profile.effects.spec.ts` (`AC-EP-13`), `employee-profile.page.spec.ts` (`AC-EP-13`) | **PASS** | `Review and Submit` opens `ReviewSubmitDialogComponent` and on confirm sends `PUT /v1/employees/me/profile` (`status: "SUBMITTED"`) + `MatSnackBar` |
| `AC-EP-14` | `employee-profile.page.spec.ts` (`AC-EP-14`) | **PASS** | `Back to previous` navigates to `['/self-service/home']` |

## Tasks
| Task | Files changed match task list? | Result |
|------|-------------------------------|--------|
| `T-EP-01` | Yes (`14 / 14` files in commit `a0f1cbc`) | **PASS** |
| `T-EP-02` | Yes (`11 / 11` files in commit `d73a8e5`) | **PASS** |
| `T-EP-03` | Yes (`7 / 7` files in commit `0e0d374`) | **PASS** (`employee-profile.page.scss`: `1,354` bytes < `1.5 kB`) |
| `T-EP-04` | Yes (`3 / 3` files in commit `9ea2042`) | **PASS** |

## Rule checks (AGENTS.md)
- [x] Standalone components + NgRx used (`employeeProfileFeature` + `EmployeeProfileEffects` provided on lazy `profile` route; zero new `NgModule`s; zero ad-hoc state in services; pure Angular Material UI + M3 `--mat-sys-*` tokens)
- [x] i18n keys present in every language file (`en.json`: 61 keys, `km.json`: 61 keys — 100% key parity)
- [x] Only listed files changed (`35 / 35` files across `T-EP-01`..`T-EP-04`)
- [x] MF shared libs still `singleton: true` and `./SelfServiceModule` exposure preserved in `webpack.config.js`

**Overall:** **PASS** (Ready for PR review)
