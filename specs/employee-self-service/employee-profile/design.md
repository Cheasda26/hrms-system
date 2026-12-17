# Design — Employee Profile (Employee Details)

- **Status:** Approved
- **Requirements:** ./requirements.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **UI references:** ./ui/employee-profile.png · ../../../docs/ui-design-system.md
- **Author:** architect-agent · **Approver:** <you>

## 1. Overview
Adds the **Employee Profile (Employee Details)** screen (`/self-service/profile`) inside `employee-self-service-app`, backed by `hrms-ess-backend` (`/v1/employees/me/profile`). When loaded inside `hrms-host` (`/self-service/profile`), the host's singleton `HttpClient` attaches the user's JWT (`Authorization: Bearer <token>`), and `hrms-ess-backend` resolves `employeeId` from the JWT `sub` claim (falling back to `emp-0001` in local standalone `:4203` `dev` mode when no bearer header is present).

The UI implements `./ui/employee-profile.png` with the `HRMSRD` Figma tokens (`docs/ui-design-system.md`):
- **Left card — General Information:** Marital Status select, `+855` Phone Number, Personal Email, `+855` Emergency Contact, Current Address, Permanent Address, and dashed green **Attach Supporting Document** dropzone (`PDF`, `JPG`, `PNG` ≤ `5 MB`).
- **Right top card — Education:** `+ Add New Degree` button and degree cards (`#006837` circular `degreeCode` badge, title, major, institution, graduation month/year, Edit & Delete actions).
- **Right bottom card — Family:** `+ Add Family Member` button and family cards (green-bordered initials avatar, full name, relationship pill, Date of Birth, phone number, Edit & Delete actions).
- **Bottom bar:** `Back to previous` (`/self-service/home`), `Save Draft` (`DRAFT`), and `Review and Submit` (`SUBMITTED`).

### AC traceability summary
| AC | Covered by |
|----|------------|
| `AC-EP-01` | `/self-service/profile` (`EmployeeProfilePage`) + `EssLayoutComponent` Profile tab → `EmployeeProfileActions.load()` → `GET /v1/employees/me/profile` |
| `AC-EP-02` | `V2__employee_profiles.sql` seeding profile, education, and family records for `emp-0001` (`sok.dara`) & `hr-0001` (`chan.bopha`) |
| `AC-EP-03` | `EmployeeProfilePage` reactive form validators (`Validators.required`, `Validators.email`) + backend `@Valid SaveEmployeeProfileRequest` |
| `AC-EP-04` | Supporting document file input/dropzone + `EmployeeProfileActions.uploadDocument` → `POST /v1/employees/me/profile/document` accepting `PDF`/`JPG`/`PNG` ≤ `5 MB` |
| `AC-EP-05` | Client-side MIME/size check (`EmployeeProfileActions.rejectDocument`) + backend `InvalidDocumentException` (`400 INVALID_DOCUMENT`) rendered with `--hrms-status-error` |
| `AC-EP-06` | `EmployeeProfilePage` Education list rendering `#006837` circular `degreeCode` badge, title, major, institution, and `graduatedMonthYear` |
| `AC-EP-07` | `+ Add New Degree` → `EducationDialogComponent` → `EmployeeProfileActions.addEducation` |
| `AC-EP-08` | Degree card Edit / Delete buttons → `EducationDialogComponent` / `EmployeeProfileActions.updateEducation` & `removeEducation` |
| `AC-EP-09` | `EmployeeProfilePage` Family list rendering initials circle, `fullName`, translated relationship pill, `dateOfBirth`, and `phoneNumber` |
| `AC-EP-10` | `+ Add Family Member` → `FamilyMemberDialogComponent` → `EmployeeProfileActions.addFamilyMember` |
| `AC-EP-11` | Family card Edit / Delete buttons → `FamilyMemberDialogComponent` / `EmployeeProfileActions.updateFamilyMember` & `removeFamilyMember` |
| `AC-EP-12` | `Save Draft` button → `EmployeeProfileActions.save({ request, status: 'DRAFT' })` → `PUT /v1/employees/me/profile` + feedback banner/snackbar |
| `AC-EP-13` | `Review and Submit` button → `ReviewSubmitDialogComponent` → `EmployeeProfileActions.save({ request, status: 'SUBMITTED' })` → `PUT /v1/employees/me/profile` |
| `AC-EP-14` | `Back to previous` button navigating to `['/self-service/home']` |

## 2. Routes & components (Angular 20 standalone)
| Route (under `/self-service`) | Component | Guard / permission | Lazy? |
|-------------------------------|-----------|--------------------|-------|
| `profile` (`/self-service/profile`) | `EmployeeProfilePage` (`src/app/self-service/pages/profile/employee-profile.page.ts`) with route-level `providers: [provideState(employeeProfileFeature), provideEffects(EmployeeProfileEffects)]` | Host `authGuard` (`ESS_VIEW`) | Yes (`loadComponent`) |

### Standalone dialog components (`src/app/self-service/pages/profile/dialogs/`)
- `EducationDialogComponent`: Material dialog with reactive form (`degreeCode`, `degreeTitle`, `major`, `institution`, `graduatedMonthYear`) used for both Add (`AC-EP-07`) and Edit (`AC-EP-08`).
- `FamilyMemberDialogComponent`: Material dialog with reactive form (`fullName`, `relationship`, `dateOfBirth`, `phoneNumber`) used for both Add (`AC-EP-10`) and Edit (`AC-EP-11`), computing `initials` automatically.
- `ReviewSubmitDialogComponent`: Material confirmation dialog summarizing General Information, Education count, and Family count before dispatching final `SUBMITTED` save (`AC-EP-13`).

## 3. NgRx
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `employeeProfile` (`employeeProfileFeature` via `createFeature`) | Provided on the `profile` route in `SELF_SERVICE_ROUTES` so it works identically in standalone (`:4203`) and federated (`:4200/self-service/profile`) modes |
| State shape | `EmployeeProfileState` (`src/app/self-service/pages/profile/store/employee-profile.models.ts`) | `{ profile: EmployeeProfileResponse \| null; educations: EducationEntryDto[]; familyMembers: FamilyMemberEntryDto[]; supportingDocument: SupportingDocumentDto \| null; loading: boolean; saving: boolean; uploadingDoc: boolean; errorKey: string \| null; docErrorKey: string \| null; successKey: string \| null }` |
| Actions | `EmployeeProfileActions` | `load`, `loadSuccess`, `loadFailure`, `addEducation`, `updateEducation`, `removeEducation`, `addFamilyMember`, `updateFamilyMember`, `removeFamilyMember`, `uploadDocument`, `uploadDocumentSuccess`, `rejectDocument`, `save`, `saveSuccess`, `saveFailure`, `clearFeedback` |
| Effects | `EmployeeProfileEffects` | `load$` → `EmployeeProfileApiService.getMyProfile()`; `uploadDocument$` → `EmployeeProfileApiService.uploadSupportingDocument(file)`; `save$` → `EmployeeProfileApiService.saveMyProfile(req)` |
| Reducer | `employeeProfileFeature` | Pure immutable updates for profile fields, `educations[]`, `familyMembers[]`, `supportingDocument`, loading/saving flags, and translated feedback keys |
| Selectors | Auto-generated by `createFeature` | `selectProfile`, `selectEducations`, `selectFamilyMembers`, `selectSupportingDocument`, `selectLoading`, `selectSaving`, `selectUploadingDoc`, `selectErrorKey`, `selectDocErrorKey`, `selectSuccessKey` |

## 4. Services
| Service | Method | HTTP | Endpoint | Maps to AC |
|---------|--------|------|----------|------------|
| `EmployeeProfileApiService` (`src/app/self-service/pages/profile/employee-profile-api.service.ts`) | `getMyProfile(): Observable<EmployeeProfileResponse>` | `GET` | `${environment.essApiBaseUrl}/v1/employees/me/profile` | `AC-EP-01`, `AC-EP-06`, `AC-EP-09` |
| `EmployeeProfileApiService` | `saveMyProfile(req: SaveEmployeeProfileRequest): Observable<EmployeeProfileResponse>` | `PUT` | `${environment.essApiBaseUrl}/v1/employees/me/profile` | `AC-EP-03`, `AC-EP-12`, `AC-EP-13` |
| `EmployeeProfileApiService` | `uploadSupportingDocument(file: File): Observable<SupportingDocumentDto>` | `POST` | `${environment.essApiBaseUrl}/v1/employees/me/profile/document` | `AC-EP-04`, `AC-EP-05` |

Mock → API switch: `EmployeeProfileApiService` calls `hrms-ess-backend` directly via `${environment.essApiBaseUrl}/v1/employees/me/profile` (`http://localhost:8082/api` in local dev, staging/prod gateway URL in remote environments). Existing `EmployeeService` (`employee.mock.ts`) on `/self-service/home` and `/self-service/dashboard` remains untouched so other pages stay unbroken.

## 5. Permissions
| Permission key | Where checked | Granted to |
|----------------|---------------|-----------|
| Authenticated (`ESS_VIEW`) | Host `authGuard` on `/self-service`; `JwtEmployeeResolver` in `hrms-ess-backend` verifying `Authorization: Bearer <jwt>` (with `dev`-profile fallback to `emp-0001` for standalone `:4203` dev) | `EMPLOYEE`, `HR` |

## 6. Module Federation (`webpack.config.js`)
- **Exposes changes:** None — `./SelfServiceModule` remains the single exposed entry module.
- **Shared (`singleton: true`):** Unchanged (`@angular/*`, `@ngrx/store`, `@ngrx/effects`, `@ngx-translate/core`, etc.).
- **Host changes needed:** None beyond `HS` (which already mounts `SelfServiceModule` at `/self-service`). Inside `employee-self-service-app`, `EssLayoutComponent` adds the `Profile` tab (`ESS.NAV.PROFILE`) linking to `/self-service/profile`.

## 7. i18n keys
Added to both `app/employee-self-service-app/public/assets/i18n/en.json` and `km.json`:

| Key | `en` | `km` |
|-----|------|------|
| `ESS.NAV.PROFILE` | `Employee Details` | `ព័ត៌មានលម្អិតបុគ្គលិក` |
| `EP.GENERAL.TITLE` | `General Information` | `ព័ត៌មានទូទៅ` |
| `EP.GENERAL.SUBTITLE` | `Update your personal and contact information.` | `ធ្វើបច្ចុប្បន្នភាពព័ត៌មានផ្ទាល់ខ្លួន និងទំនាក់ទំនងរបស់អ្នក។` |
| `EP.GENERAL.MARITAL_STATUS` | `Marital Status` | `ស្ថានភាពគ្រួសារ` |
| `EP.GENERAL.PHONE_NUMBER` | `Phone Number` | `លេខទូរស័ព្ទ` |
| `EP.GENERAL.PERSONAL_EMAIL` | `Personal Email` | `អ៊ីមែលផ្ទាល់ខ្លួន` |
| `EP.GENERAL.EMERGENCY_CONTACT` | `Emergency Contact` | `ទំនាក់ទំនងបន្ទាន់` |
| `EP.GENERAL.CURRENT_ADDRESS` | `Current Address` | `អាសយដ្ឋានបច្ចុប្បន្ន` |
| `EP.GENERAL.PERMANENT_ADDRESS` | `Permanent Address` | `អាសយដ្ឋានអចិន្ត្រៃយ៍` |
| `EP.MARITAL.SINGLE` | `Single` | `នៅលីវ` |
| `EP.MARITAL.MARRIED` | `Married` | `រៀបការរួច` |
| `EP.MARITAL.DIVORCED` | `Divorced` | `លែងលះ` |
| `EP.MARITAL.WIDOWED` | `Widowed` | `មេម៉ាយ / ពោះម៉ាយ` |
| `EP.DOC.TITLE` | `Attach Supporting Document` | `ភ្ជាប់ឯកសារយោង` |
| `EP.DOC.SUBTITLE` | `Upload any document that supports your personal information.` | `បង្ហោះឯកសារដែលបញ្ជាក់ព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នក។` |
| `EP.DOC.DROPZONE` | `Click to upload or drag and drop any file in PDF, JPG, PNG` | `ចុចដើម្បីបង្ហោះ ឬទម្លាក់ឯកសារជា PDF, JPG, PNG` |
| `EP.DOC.MAX_SIZE` | `(Max size 5 MB)` | `(ទំហំអតិបរមា 5 MB)` |
| `EP.DOC.ERROR_INVALID` | `Only PDF, JPG, or PNG files up to 5 MB are allowed.` | `អនុញ្ញាតតែឯកសារ PDF, JPG ឬ PNG ដែលមានទំហំត្រឹម 5 MB ប៉ុណ្ណោះ។` |
| `EP.EDU.TITLE` | `Education` | `កម្រិតវប្បធម៌` |
| `EP.EDU.SUBTITLE` | `Add or update your education details.` | `បន្ថែម ឬកែប្រែព័ត៌មានកម្រិតវប្បធម៌របស់អ្នក។` |
| `EP.EDU.ADD` | `Add New Degree` | `បន្ថែមសញ្ញាបត្រថ្មី` |
| `EP.EDU.GRADUATED` | `Graduated` | `បញ្ចប់ការសិក្សា` |
| `EP.EDU.DEGREE_CODE` | `Short Code (e.g. BBA)` | `កូដកាត់ (ឧ. BBA)` |
| `EP.EDU.DEGREE_TITLE` | `Degree Title` | `ឈ្មោះសញ្ញាបត្រ` |
| `EP.EDU.MAJOR` | `Major` | `ជំនាញ` |
| `EP.EDU.INSTITUTION` | `University / Institution` | `សាកលវិទ្យាល័យ / គ្រឹះស្ថាន` |
| `EP.EDU.GRADUATED_DATE` | `Graduation Month & Year` | `ខែ និងឆ្នាំបញ្ចប់ការសិក្សា` |
| `EP.FAM.TITLE` | `Family` | `សមាជិកគ្រួសារ` |
| `EP.FAM.SUBTITLE` | `Add or update your family members.` | `បន្ថែម ឬកែប្រែព័ត៌មានសមាជិកគ្រួសាររបស់អ្នក។` |
| `EP.FAM.ADD` | `Add Family Member` | `បន្ថែមសមាជិកគ្រួសារ` |
| `EP.FAM.FULL_NAME` | `Full Name` | `គោត្តនាម និងនាម` |
| `EP.FAM.RELATIONSHIP` | `Relationship` | `ត្រូវជា` |
| `EP.FAM.DOB` | `Date of Birth:` | `ថ្ងៃខែឆ្នាំកំណើត៖` |
| `EP.FAM.PHONE` | `Phone Number` | `លេខទូរស័ព្ទ` |
| `EP.REL.FATHER` | `Father` | `ឪពុក` |
| `EP.REL.MOTHER` | `Mother` | `ម្តាយ` |
| `EP.REL.SIBLING` | `Sibling` | `បងប្អូន` |
| `EP.REL.SPOUSE` | `Spouse` | `ប្តី / ប្រពន្ធ` |
| `EP.REL.CHILD` | `Child` | `កូន` |
| `EP.ACTIONS.BACK` | `Back to previous` | `ត្រឡប់ក្រោយ` |
| `EP.ACTIONS.SAVE_DRAFT` | `Save Draft` | `រក្សាទុកព្រាង` |
| `EP.ACTIONS.REVIEW_SUBMIT` | `Review and Submit` | `ពិនិត្យ និងដាក់ស្នើ` |
| `EP.ACTIONS.SAVE` | `Save` | `រក្សាទុក` |
| `EP.ACTIONS.CANCEL` | `Cancel` | `បោះបង់` |
| `EP.ACTIONS.CONFIRM_SUBMIT` | `Confirm & Submit` | `បញ្ជាក់ និងដាក់ស្នើ` |
| `EP.REVIEW.TITLE` | `Review Profile Submission` | `ពិនិត្យព័ត៌មានមុនដាក់ស្នើ` |
| `EP.VALIDATION.REQUIRED` | `This field is required.` | `តម្រូវឱ្យបំពេញព័ត៌មាននេះ។` |
| `EP.VALIDATION.EMAIL` | `Please enter a valid email address.` | `សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។` |
| `EP.FEEDBACK.DRAFT_SAVED` | `Draft saved successfully.` | `បានរក្សាទុកព្រាងដោយជោគជ័យ។` |
| `EP.FEEDBACK.SUBMITTED` | `Employee details submitted successfully.` | `បានដាក់ស្នើព័ត៌មានបុគ្គលិកដោយជោគជ័យ។` |
| `EP.FEEDBACK.ERROR` | `Could not save employee details. Please check your inputs.` | `មិនអាចរក្សាទុកព័ត៌មានបុគ្គលិកបានទេ។` |

## 8. Backend (Spring Boot — `hrms-ess-backend`)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|
| `GET /v1/employees/me/profile` | `EmployeeProfileController` | `EmployeeProfileService` + `JwtEmployeeResolver` | `EmployeeProfile` (`employee_profiles`), `EmployeeEducation` (`employee_educations`), `EmployeeFamilyMember` (`employee_family_members`) |
| `PUT /v1/employees/me/profile` | `EmployeeProfileController` | `EmployeeProfileService` | Replaces child `educations` & `familyMembers` collections atomically in `@Transactional` |
| `POST /v1/employees/me/profile/document` | `EmployeeProfileController` | `EmployeeProfileService.validateSupportingDocument(MultipartFile)` | Validates MIME (`application/pdf`, `image/jpeg`, `image/png`) & `size <= 5_242_880`, updates document metadata |

### Backend details
- **`application.yaml`:** Add `app.jwt.secret: ${JWT_SECRET:ardb-hrms-dev-jwt-secret-key-min-32-bytes-long}`, `app.auth.dev-fallback-employee-id: emp-0001`, and `spring.servlet.multipart.max-file-size: 10MB` / `max-request-size: 10MB` (so files > 5 MB reach `EmployeeProfileService` and return a clean `400 INVALID_DOCUMENT` JSON error!).
- **`V2__employee_profiles.sql`:** Creates `employee_profiles`, `employee_educations`, and `employee_family_members` and seeds records for `emp-0001` (`sok.dara` — matching `./ui/employee-profile.png`: `SINGLE`, `Nita123@gmail.com`, `BBA` degree, family members `Sok Visal` `FATHER`, `Chan Sreyneang` `MOTHER`, `Sokchan Ahliza` `SIBLING`) and `hr-0001` (`chan.bopha`).
- **`InvalidDocumentException` & `UnauthorizedException`:** Handled in `GlobalExceptionHandler` (`400 INVALID_DOCUMENT` and `401 UNAUTHORIZED`).

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|
| `hrms-ess-backend` | `src/main/resources/application.yaml` | Change (add `app.jwt.secret`, `app.auth.dev-fallback-employee-id`, multipart 10MB limit) |
| `hrms-ess-backend` | `src/main/resources/db/migration/V2__employee_profiles.sql` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/InvalidDocumentException.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/UnauthorizedException.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/GlobalExceptionHandler.java` | Change (handle `InvalidDocumentException` → `400` and `UnauthorizedException` → `401`) |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/auth/JwtEmployeeResolver.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfile.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeEducation.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeFamilyMember.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileRepository.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/dto/EmployeeProfileDtos.java` | Create (`MaritalStatus`, `ProfileStatus`, `FamilyRelationship`, `SupportingDocumentDto`, `EducationEntryDto`, `FamilyMemberEntryDto`, `SaveEmployeeProfileRequest`, `EmployeeProfileResponse`) |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileService.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileController.java` | Create |
| `hrms-ess-backend` | `src/test/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileControllerTest.java` | Create (`AC-EP-01..05`, `AC-EP-07..08`, `AC-EP-10..13`) |
| `employee-self-service-app` | `src/styles.scss` | Change (add `HRMSRD` Figma CSS custom properties from `docs/ui-design-system.md`) |
| `employee-self-service-app` | `src/environments/environment.ts` | Change (set default `essApiBaseUrl` fallback) |
| `employee-self-service-app` | `src/environments/environment.staging.ts` | Change (set staging `essApiBaseUrl` fallback) |
| `employee-self-service-app` | `public/assets/i18n/en.json` | Change (add `ESS.NAV.PROFILE` and `EP.*` keys) |
| `employee-self-service-app` | `public/assets/i18n/km.json` | Change (add `ESS.NAV.PROFILE` and `EP.*` keys) |
| `employee-self-service-app` | `src/app/self-service/pages/profile/store/employee-profile.models.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/store/employee-profile.actions.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/store/employee-profile.reducer.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/store/employee-profile.effects.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/store/employee-profile.effects.spec.ts` | Create (`AC-EP-01`, `AC-EP-04`, `AC-EP-12`, `AC-EP-13`) |
| `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile-api.service.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/dialogs/education-dialog.component.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/dialogs/family-member-dialog.component.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/dialogs/review-submit-dialog.component.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile.page.ts` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile.page.html` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile.page.scss` | Create |
| `employee-self-service-app` | `src/app/self-service/pages/profile/employee-profile.page.spec.ts` | Create (`AC-EP-01`, `AC-EP-03..14`) |
| `employee-self-service-app` | `src/app/self-service/layout/ess-layout.component.ts` | Change (add `profile` tab link `ESS.NAV.PROFILE`) |
| `employee-self-service-app` | `src/app/self-service/self-service.routes.ts` | Change (register `profile` lazy route with `provideState(employeeProfileFeature)` + `provideEffects(EmployeeProfileEffects)`) |
| `employee-self-service-app` | `src/app/self-service/self-service.routes.spec.ts` | Change (assert `profile` route is registered) |

## 10. Risks & open questions
- None blocking. Providing `employeeProfileFeature` and `EmployeeProfileEffects` directly on the `profile` route in `SELF_SERVICE_ROUTES` guarantees NgRx state & effects initialize identically whether `SelfServiceModule` is federated inside `hrms-host` or run standalone on `:4203`.
