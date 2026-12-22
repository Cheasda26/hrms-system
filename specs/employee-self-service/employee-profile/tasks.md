# Tasks â€” Employee Profile (Employee Details)

- **Status:** Approved
- **Design:** ./design.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **Author:** planner-agent Â· **Reviewer:** <you>

Legend: `[ ]` todo Â· `[~]` in progress Â· `[x]` verified PASS
Parallel group: tasks in the same group touching **different repos** may run in parallel (`T-EP-01` + `T-EP-02` in Group `A`).

| Done | ID | Title | Repo | Files (only these may change) | Covers ACs | Depends on | Group |
|------|----|-------|------|-------------------------------|-----------|------------|-------|
| [x] | T-EP-01 | Backend profile schema, seeded profiles & `/v1/employees/me/profile` endpoints | `hrms-ess-backend` | `src/main/resources/application.yaml`, `src/main/resources/db/migration/V2__employee_profiles.sql`, `src/main/java/kh/com/ardb/hrms/ess/common/InvalidDocumentException.java`, `src/main/java/kh/com/ardb/hrms/ess/common/UnauthorizedException.java`, `src/main/java/kh/com/ardb/hrms/ess/common/GlobalExceptionHandler.java`, `src/main/java/kh/com/ardb/hrms/ess/auth/JwtEmployeeResolver.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfile.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeEducation.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeFamilyMember.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileRepository.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/dto/EmployeeProfileDtos.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileService.java`, `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileController.java`, `src/test/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileControllerTest.java` | AC-EP-01, AC-EP-02, AC-EP-03, AC-EP-04, AC-EP-05, AC-EP-07, AC-EP-08, AC-EP-10, AC-EP-11, AC-EP-12, AC-EP-13 | â€” | A |
| [x] | T-EP-02 | Figma CSS tokens, `en`/`km` i18n, `EmployeeProfileApiService` & NgRx `employeeProfile` slice | `employee-self-service-app` | `src/styles.scss`, `src/environments/environment.ts`, `src/environments/environment.staging.ts`, `public/assets/i18n/en.json`, `public/assets/i18n/km.json`, `src/app/self-service/pages/profile/employee-profile-api.service.ts`, `src/app/self-service/pages/profile/store/employee-profile.models.ts`, `src/app/self-service/pages/profile/store/employee-profile.actions.ts`, `src/app/self-service/pages/profile/store/employee-profile.reducer.ts`, `src/app/self-service/pages/profile/store/employee-profile.effects.ts`, `src/app/self-service/pages/profile/store/employee-profile.effects.spec.ts` | AC-EP-01, AC-EP-04, AC-EP-05, AC-EP-07, AC-EP-08, AC-EP-10, AC-EP-11, AC-EP-12, AC-EP-13 | â€” | A |
| [x] | T-EP-03 | Standalone `EmployeeProfilePage` & Education / Family / Review dialogs | `employee-self-service-app` | `src/app/self-service/pages/profile/dialogs/education-dialog.component.ts`, `src/app/self-service/pages/profile/dialogs/family-member-dialog.component.ts`, `src/app/self-service/pages/profile/dialogs/review-submit-dialog.component.ts`, `src/app/self-service/pages/profile/employee-profile.page.ts`, `src/app/self-service/pages/profile/employee-profile.page.html`, `src/app/self-service/pages/profile/employee-profile.page.scss`, `src/app/self-service/pages/profile/employee-profile.page.spec.ts` | AC-EP-01, AC-EP-03, AC-EP-04, AC-EP-05, AC-EP-06, AC-EP-07, AC-EP-08, AC-EP-09, AC-EP-10, AC-EP-11, AC-EP-12, AC-EP-13, AC-EP-14 | T-EP-02 | B |
| [x] | T-EP-04 | Register `/self-service/profile` route & `EssLayoutComponent` tab | `employee-self-service-app` | `src/app/self-service/layout/ess-layout.component.ts`, `src/app/self-service/self-service.routes.ts`, `src/app/self-service/self-service.routes.spec.ts` | AC-EP-01 | T-EP-03 | C |

---

## Task details

### T-EP-01 â€” Backend profile schema, seeded profiles & `/v1/employees/me/profile` endpoints
- **Repo:** `app/hrms-ess-backend`
- **Files:** 14 backend files listed in table above
- **Covers:** `AC-EP-01..05`, `AC-EP-07..08`, `AC-EP-10..13`
- **Steps:**
  1. Configure `app.jwt.secret`, `app.auth.dev-fallback-employee-id: emp-0001`, and `10MB` multipart limit in `application.yaml`.
  2. Write `V2__employee_profiles.sql` creating `employee_profiles`, `employee_educations`, and `employee_family_members`, seeding `emp-0001` (`sok.dara`) and `hr-0001` (`chan.bopha`) matching `./ui/employee-profile.png`.
  3. Implement `JwtEmployeeResolver`, JPA entities/repository, DTOs, `InvalidDocumentException` (`400 INVALID_DOCUMENT`) & `UnauthorizedException` (`401`), `EmployeeProfileService`, and `EmployeeProfileController` (`GET /v1/employees/me/profile`, `PUT /v1/employees/me/profile`, `POST /v1/employees/me/profile/document`).
- **Tests required:** `EmployeeProfileControllerTest` with test names referencing each covered `AC-EP-` ID.
- **Done when:** `.\mvnw.cmd verify` passes.

### T-EP-02 â€” Figma M3 `--mat-sys-*` tokens, `en`/`km` i18n, `EmployeeProfileApiService` & NgRx `employeeProfile` slice
- **Repo:** `app/employee-self-service-app`
- **Files:** 11 frontend files listed in table above
- **Covers:** `AC-EP-01`, `AC-EP-04`, `AC-EP-05`, `AC-EP-07`, `AC-EP-08`, `AC-EP-10`, `AC-EP-11`, `AC-EP-12`, `AC-EP-13`
- **Steps:**
  1. Add `HRMSRD` CSS variables and `--mat-sys-*` Material 3 theme overrides (`docs/ui-design-system.md` Section 5) to `src/styles.scss`, configure `essApiBaseUrl` fallbacks, and add all `ESS.NAV.PROFILE` + `EP.*` keys to `en.json` and `km.json`.
  2. Implement `EmployeeProfileApiService` and NgRx `employeeProfileFeature` (models, actions, reducer, selectors, effects, including `MatSnackBar` notifications on save success/error).
- **Tests required:** `employee-profile.effects.spec.ts` referencing all covered `AC-EP-` IDs.
- **Done when:** `npm run build` + `npm test` pass in `app/employee-self-service-app`.

### T-EP-03 â€” Standalone Angular Material `EmployeeProfilePage` & `MatDialog` dialogs
- **Repo:** `app/employee-self-service-app`
- **Files:** 7 component/dialog/spec files listed in table above
- **Covers:** `AC-EP-01`, `AC-EP-03..14`
- **Steps:**
  1. Build standalone `MatDialog` dialogs (`EducationDialogComponent`, `FamilyMemberDialogComponent` with `MatDatepicker` + `MatSelect`, `ReviewSubmitDialogComponent` with `MatList`).
  2. Build standalone `EmployeeProfilePage` using pure Angular Material components (`MatAccordion` + `MatExpansionPanel`, `MatFormField` `appearance="outline"`, `MatSelect`, `MatInput`, `MatCard`, `MatChipSet`/`MatChip`, `MatButton`/`MatIconButton`, `MatProgressBar`, `MatSnackBar`) and layout-only CSS Grid spacing (`< 1.5 kB` in `employee-profile.page.scss`).
- **Tests required:** `employee-profile.page.spec.ts` referencing `AC-EP-01` and `AC-EP-03` through `AC-EP-14`.
- **Done when:** `npm run build` + `npm test` pass in `app/employee-self-service-app` with zero style budget warnings.

### T-EP-04 â€” Register `/self-service/profile` route (`provideNativeDateAdapter` + NgRx) & `EssLayoutComponent` tab
- **Repo:** `app/employee-self-service-app`
- **Files:** `ess-layout.component.ts`, `self-service.routes.ts`, `self-service.routes.spec.ts`
- **Covers:** `AC-EP-01`
- **Steps:**
  1. Add `{ path: 'profile', labelKey: 'ESS.NAV.PROFILE' }` to `EssLayoutComponent.links`.
  2. Register `profile` lazy route in `SELF_SERVICE_ROUTES` with route-level `providers: [provideNativeDateAdapter(), provideState(employeeProfileFeature), provideEffects(EmployeeProfileEffects)]`.
- **Tests required:** Spec in `self-service.routes.spec.ts` referencing `AC-EP-01`.
- **Done when:** `npm run build` + `npm test` pass in `app/employee-self-service-app`.
