# Design â€” Employee Profile (Employee Details)

- **Status:** Approved
- **Requirements:** ./requirements.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **UI references:** ./ui/employee-profile.png Â· ../../../docs/ui-design-system.md
- **Author:** architect-agent Â· **Approver:** <you>

## 1. Overview
Adds the **Employee Profile (Employee Details)** screen (`/self-service/profile`) inside `employee-self-service-app`, backed by `hrms-ess-backend` (`/v1/employees/me/profile`). When loaded inside `hrms-host` (`/self-service/profile`), the host's singleton `HttpClient` attaches the user's JWT (`Authorization: Bearer <token>`), and `hrms-ess-backend` resolves `employeeId` from the JWT `sub` claim (falling back to `emp-0001` in local standalone `:4203` `dev` mode when no bearer header is present).

The UI implements `./ui/employee-profile.png` using **Angular Material components + Material 3 (`--mat-sys-*`) theming** (`docs/ui-design-system.md` Section 5) and layout-only component SCSS (`< 1.5 kB`):
- **Left collapsible panel â€” General Information (`MatExpansionPanel`):** `MatFormField` (`appearance="outline"`), `MatSelect` (`maritalStatus`), `MatInput` (`matTextPrefix` `+855` Phone Number & Emergency Contact, Personal Email, `textarea[matInput]` Current & Permanent Address, `mat-error`), and a `MatCard` (`appearance="outlined"`) upload section with `button[mat-stroked-button]` file picker, `MatProgressBar`, `MatChipSet`/`MatChip` attached file badge, and `mat-error` (`PDF`, `JPG`, `PNG` â‰¤ `5 MB`).
- **Right top collapsible panel â€” Education (`MatExpansionPanel`):** `button[mat-stroked-button]` (`+ Add New Degree`) and `MatCard` (`appearance="outlined"`) degree items (`div[mat-card-avatar]` `degreeCode` badge, `MatCardTitle`, `MatCardSubtitle`, `button[mat-icon-button]` Edit & Delete actions).
- **Right bottom collapsible panel â€” Family (`MatExpansionPanel`):** `button[mat-stroked-button]` (`+ Add Family Member`) and `MatCard` (`appearance="outlined"`) family items (`div[mat-card-avatar]` initials avatar, `MatCardTitle` + `MatChip` relationship badge, `MatCardSubtitle` Date of Birth & phone, `button[mat-icon-button]` Edit & Delete actions).
- **Bottom action bar:** `button[mat-stroked-button]` (`Back to previous` â†’ `/self-service/home`), `button[mat-stroked-button]` (`Save Draft` â†’ `DRAFT`), and `button[mat-flat-button]` (`Review and Submit` â†’ `SUBMITTED`), with `MatSnackBar` feedback notifications.

### AC traceability summary
| AC | Covered by |
|----|------------|
| `AC-EP-01` | `/self-service/profile` (`EmployeeProfilePage`) + `EssLayoutComponent` Profile tab â†’ `EmployeeProfileActions.load()` â†’ `GET /v1/employees/me/profile` |
| `AC-EP-02` | `V2__employee_profiles.sql` seeding profile, education, and family records for `emp-0001` (`sok.dara`) & `hr-0001` (`chan.bopha`) |
| `AC-EP-03` | `EmployeeProfilePage` reactive form validators (`Validators.required`, `Validators.email`) + backend `@Valid SaveEmployeeProfileRequest` |
| `AC-EP-04` | Supporting document file input/dropzone + `EmployeeProfileActions.uploadDocument` â†’ `POST /v1/employees/me/profile/document` accepting `PDF`/`JPG`/`PNG` â‰¤ `5 MB` |
| `AC-EP-05` | Client-side MIME/size check (`EmployeeProfileActions.rejectDocument`) + backend `InvalidDocumentException` (`400 INVALID_DOCUMENT`) rendered with `--hrms-status-error` |
| `AC-EP-06` | `EmployeeProfilePage` Education list rendering `#006837` circular `degreeCode` badge, title, major, institution, and `graduatedMonthYear` |
| `AC-EP-07` | `+ Add New Degree` â†’ `EducationDialogComponent` â†’ `EmployeeProfileActions.addEducation` |
| `AC-EP-08` | Degree card Edit / Delete buttons â†’ `EducationDialogComponent` / `EmployeeProfileActions.updateEducation` & `removeEducation` |
| `AC-EP-09` | `EmployeeProfilePage` Family list rendering initials circle, `fullName`, translated relationship pill, `dateOfBirth`, and `phoneNumber` |
| `AC-EP-10` | `+ Add Family Member` â†’ `FamilyMemberDialogComponent` â†’ `EmployeeProfileActions.addFamilyMember` |
| `AC-EP-11` | Family card Edit / Delete buttons â†’ `FamilyMemberDialogComponent` / `EmployeeProfileActions.updateFamilyMember` & `removeFamilyMember` |
| `AC-EP-12` | `Save Draft` button â†’ `EmployeeProfileActions.save({ request, status: 'DRAFT' })` â†’ `PUT /v1/employees/me/profile` + feedback banner/snackbar |
| `AC-EP-13` | `Review and Submit` button â†’ `ReviewSubmitDialogComponent` â†’ `EmployeeProfileActions.save({ request, status: 'SUBMITTED' })` â†’ `PUT /v1/employees/me/profile` |
| `AC-EP-14` | `Back to previous` button navigating to `['/self-service/home']` |

## 2. Routes & components (Angular 20 standalone)
| Route (under `/self-service`) | Component | Guard / permission | Lazy? |
|-------------------------------|-----------|--------------------|-------|
| `profile` (`/self-service/profile`) | `EmployeeProfilePage` (`src/app/self-service/pages/profile/employee-profile.page.ts`) with route-level `providers: [provideNativeDateAdapter(), provideState(employeeProfileFeature), provideEffects(EmployeeProfileEffects)]` | Host `authGuard` (`ESS_VIEW`) | Yes (`loadComponent`) |

### Standalone Angular Material dialog components (`src/app/self-service/pages/profile/dialogs/`)
- `EducationDialogComponent`: `MatDialogModule` (`mat-dialog-title`, `mat-dialog-content`, `mat-dialog-actions`) + `MatFormField` (`appearance="outline"`), `MatInput`, and `MatButton` (`degreeCode`, `degreeTitle`, `major`, `institution`, `graduatedMonthYear`) for Add (`AC-EP-07`) and Edit (`AC-EP-08`).
- `FamilyMemberDialogComponent`: `MatDialogModule` + `MatFormField` (`appearance="outline"`), `MatInput`, `MatSelect` (`relationship`), `MatDatepicker` (`dateOfBirth`), and `MatButton` for Add (`AC-EP-10`) and Edit (`AC-EP-11`).
- `ReviewSubmitDialogComponent`: `MatDialogModule` + `MatList` + `MatDivider` + `MatButton` summarizing General Information, Education count, and Family count before dispatching final `SUBMITTED` save (`AC-EP-13`).

## 3. NgRx
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `employeeProfile` (`employeeProfileFeature` via `createFeature`) | Provided on the `profile` route in `SELF_SERVICE_ROUTES` so it works identically in standalone (`:4203`) and federated (`:4200/self-service/profile`) modes |
| State shape | `EmployeeProfileState` (`src/app/self-service/pages/profile/store/employee-profile.models.ts`) | `{ profile: EmployeeProfileResponse \| null; educations: EducationEntryDto[]; familyMembers: FamilyMemberEntryDto[]; supportingDocument: SupportingDocumentDto \| null; loading: boolean; saving: boolean; uploadingDoc: boolean; errorKey: string \| null; docErrorKey: string \| null; successKey: string \| null }` |
| Actions | `EmployeeProfileActions` | `load`, `loadSuccess`, `loadFailure`, `addEducation`, `updateEducation`, `removeEducation`, `addFamilyMember`, `updateFamilyMember`, `removeFamilyMember`, `uploadDocument`, `uploadDocumentSuccess`, `rejectDocument`, `save`, `saveSuccess`, `saveFailure`, `clearFeedback` |
| Effects | `EmployeeProfileEffects` | `load$` â†’ `EmployeeProfileApiService.getMyProfile()`; `uploadDocument$` â†’ `EmployeeProfileApiService.uploadSupportingDocument(file)`; `save$` â†’ `EmployeeProfileApiService.saveMyProfile(req)` |
| Reducer | `employeeProfileFeature` | Pure immutable updates for profile fields, `educations[]`, `familyMembers[]`, `supportingDocument`, loading/saving flags, and translated feedback keys |
| Selectors | Auto-generated by `createFeature` | `selectProfile`, `selectEducations`, `selectFamilyMembers`, `selectSupportingDocument`, `selectLoading`, `selectSaving`, `selectUploadingDoc`, `selectErrorKey`, `selectDocErrorKey`, `selectSuccessKey` |

## 4. Services
| Service | Method | HTTP | Endpoint | Maps to AC |
|---------|--------|------|----------|------------|
| `EmployeeProfileApiService` (`src/app/self-service/pages/profile/employee-profile-api.service.ts`) | `getMyProfile(): Observable<EmployeeProfileResponse>` | `GET` | `${environment.essApiBaseUrl}/v1/employees/me/profile` | `AC-EP-01`, `AC-EP-06`, `AC-EP-09` |
| `EmployeeProfileApiService` | `saveMyProfile(req: SaveEmployeeProfileRequest): Observable<EmployeeProfileResponse>` | `PUT` | `${environment.essApiBaseUrl}/v1/employees/me/profile` | `AC-EP-03`, `AC-EP-12`, `AC-EP-13` |
| `EmployeeProfileApiService` | `uploadSupportingDocument(file: File): Observable<SupportingDocumentDto>` | `POST` | `${environment.essApiBaseUrl}/v1/employees/me/profile/document` | `AC-EP-04`, `AC-EP-05` |

Mock â†’ API switch: `EmployeeProfileApiService` calls `hrms-ess-backend` directly via `${environment.essApiBaseUrl}/v1/employees/me/profile` (`http://localhost:8082/api` in local dev, staging/prod gateway URL in remote environments). Existing `EmployeeService` (`employee.mock.ts`) on `/self-service/home` and `/self-service/dashboard` remains untouched so other pages stay unbroken.

## 5. Permissions
| Permission key | Where checked | Granted to |
|----------------|---------------|-----------|
| Authenticated (`ESS_VIEW`) | Host `authGuard` on `/self-service`; `JwtEmployeeResolver` in `hrms-ess-backend` verifying `Authorization: Bearer <jwt>` (with `dev`-profile fallback to `emp-0001` for standalone `:4203` dev) | `EMPLOYEE`, `HR` |

## 6. Module Federation (`webpack.config.js`)
- **Exposes changes:** None â€” `./SelfServiceModule` remains the single exposed entry module.
- **Shared (`singleton: true`):** Unchanged (`@angular/*`, `@ngrx/store`, `@ngrx/effects`, `@ngx-translate/core`, etc.).
- **Host changes needed:** None beyond `HS` (which already mounts `SelfServiceModule` at `/self-service`). Inside `employee-self-service-app`, `EssLayoutComponent` adds the `Profile` tab (`ESS.NAV.PROFILE`) linking to `/self-service/profile`.

## 7. i18n keys
Added to both `app/employee-self-service-app/public/assets/i18n/en.json` and `km.json`:

| Key | `en` | `km` |
|-----|------|------|
| `ESS.NAV.PROFILE` | `Employee Details` | `áž–áŸážáŸŒáž˜áž¶áž“áž›áž˜áŸ’áž¢áž·ážáž”áž»áž‚áŸ’áž‚áž›áž·áž€` |
| `EP.GENERAL.TITLE` | `General Information` | `áž–áŸážáŸŒáž˜áž¶áž“áž‘áž¼áž‘áŸ…` |
| `EP.GENERAL.SUBTITLE` | `Update your personal and contact information.` | `áž’áŸ’ážœáž¾áž”áž…áŸ’áž…áž»áž”áŸ’áž”áž“áŸ’áž“áž—áž¶áž–áž–áŸážáŸŒáž˜áž¶áž“áž•áŸ’áž‘áž¶áž›áŸ‹ážáŸ’áž›áž½áž“ áž“áž·áž„áž‘áŸ†áž“áž¶áž€áŸ‹áž‘áŸ†áž“áž„ážšáž”ážŸáŸ‹áž¢áŸ’áž“áž€áŸ”` |
| `EP.GENERAL.MARITAL_STATUS` | `Marital Status` | `ážŸáŸ’ážáž¶áž“áž—áž¶áž–áž‚áŸ’ážšáž½ážŸáž¶ážš` |
| `EP.GENERAL.PHONE_NUMBER` | `Phone Number` | `áž›áŸážáž‘áž¼ážšážŸáŸáž–áŸ’áž‘` |
| `EP.GENERAL.PERSONAL_EMAIL` | `Personal Email` | `áž¢áŸŠáž¸áž˜áŸ‚áž›áž•áŸ’áž‘áž¶áž›áŸ‹ážáŸ’áž›áž½áž“` |
| `EP.GENERAL.EMERGENCY_CONTACT` | `Emergency Contact` | `áž‘áŸ†áž“áž¶áž€áŸ‹áž‘áŸ†áž“áž„áž”áž“áŸ’áž‘áž¶áž“áŸ‹` |
| `EP.GENERAL.CURRENT_ADDRESS` | `Current Address` | `áž¢áž¶ážŸáž™ážŠáŸ’áž‹áž¶áž“áž”áž…áŸ’áž…áž»áž”áŸ’áž”áž“áŸ’áž“` |
| `EP.GENERAL.PERMANENT_ADDRESS` | `Permanent Address` | `áž¢áž¶ážŸáž™ážŠáŸ’áž‹áž¶áž“áž¢áž…áž·áž“áŸ’ážáŸ’ážšáŸƒáž™áŸ` |
| `EP.MARITAL.SINGLE` | `Single` | `áž“áŸ…áž›áž¸ážœ` |
| `EP.MARITAL.MARRIED` | `Married` | `ážšáŸ€áž”áž€áž¶ážšážšáž½áž…` |
| `EP.MARITAL.DIVORCED` | `Divorced` | `áž›áŸ‚áž„áž›áŸ‡` |
| `EP.MARITAL.WIDOWED` | `Widowed` | `áž˜áŸáž˜áŸ‰áž¶áž™ / áž–áŸ„áŸ‡áž˜áŸ‰áž¶áž™` |
| `EP.DOC.TITLE` | `Attach Supporting Document` | `áž—áŸ’áž‡áž¶áž”áŸ‹áž¯áž€ážŸáž¶ážšáž™áŸ„áž„` |
| `EP.DOC.SUBTITLE` | `Upload any document that supports your personal information.` | `áž”áž„áŸ’áž áŸ„áŸ‡áž¯áž€ážŸáž¶ážšážŠáŸ‚áž›áž”áž‰áŸ’áž‡áž¶áž€áŸ‹áž–áŸážáŸŒáž˜áž¶áž“áž•áŸ’áž‘áž¶áž›áŸ‹ážáŸ’áž›áž½áž“ážšáž”ážŸáŸ‹áž¢áŸ’áž“áž€áŸ”` |
| `EP.DOC.DROPZONE` | `Click to upload or drag and drop any file in PDF, JPG, PNG` | `áž…áž»áž…ážŠáž¾áž˜áŸ’áž”áž¸áž”áž„áŸ’áž áŸ„áŸ‡ áž¬áž‘áž˜áŸ’áž›áž¶áž€áŸ‹áž¯áž€ážŸáž¶ážšáž‡áž¶ PDF, JPG, PNG` |
| `EP.DOC.MAX_SIZE` | `(Max size 5 MB)` | `(áž‘áŸ†áž áŸ†áž¢ážáž·áž”ážšáž˜áž¶ 5 MB)` |
| `EP.DOC.ERROR_INVALID` | `Only PDF, JPG, or PNG files up to 5 MB are allowed.` | `áž¢áž“áž»áž‰áŸ’áž‰áž¶ážážáŸ‚áž¯áž€ážŸáž¶ážš PDF, JPG áž¬ PNG ážŠáŸ‚áž›áž˜áž¶áž“áž‘áŸ†áž áŸ†ážáŸ’ážšáž¹áž˜ 5 MB áž”áŸ‰áž»ážŽáŸ’ážŽáŸ„áŸ‡áŸ”` |
| `EP.EDU.TITLE` | `Education` | `áž€áž˜áŸ’ážšáž·ážážœáž”áŸ’áž”áž’áž˜áŸŒ` |
| `EP.EDU.SUBTITLE` | `Add or update your education details.` | `áž”áž“áŸ’ážáŸ‚áž˜ áž¬áž€áŸ‚áž”áŸ’ážšáŸ‚áž–áŸážáŸŒáž˜áž¶áž“áž€áž˜áŸ’ážšáž·ážážœáž”áŸ’áž”áž’áž˜áŸŒážšáž”ážŸáŸ‹áž¢áŸ’áž“áž€áŸ”` |
| `EP.EDU.ADD` | `Add New Degree` | `áž”áž“áŸ’ážáŸ‚áž˜ážŸáž‰áŸ’áž‰áž¶áž”ážáŸ’ážšážáŸ’áž˜áž¸` |
| `EP.EDU.GRADUATED` | `Graduated` | `áž”áž‰áŸ’áž…áž”áŸ‹áž€áž¶ážšážŸáž·áž€áŸ’ážŸáž¶` |
| `EP.EDU.DEGREE_CODE` | `Short Code (e.g. BBA)` | `áž€áž¼ážŠáž€áž¶ážáŸ‹ (áž§. BBA)` |
| `EP.EDU.DEGREE_TITLE` | `Degree Title` | `ážˆáŸ’áž˜áŸ„áŸ‡ážŸáž‰áŸ’áž‰áž¶áž”ážáŸ’ážš` |
| `EP.EDU.MAJOR` | `Major` | `áž‡áŸ†áž“áž¶áž‰` |
| `EP.EDU.INSTITUTION` | `University / Institution` | `ážŸáž¶áž€áž›ážœáž·áž‘áŸ’áž™áž¶áž›áŸáž™ / áž‚áŸ’ážšáž¹áŸ‡ážŸáŸ’ážáž¶áž“` |
| `EP.EDU.GRADUATED_DATE` | `Graduation Month & Year` | `ážáŸ‚ áž“áž·áž„áž†áŸ’áž“áž¶áŸ†áž”áž‰áŸ’áž…áž”áŸ‹áž€áž¶ážšážŸáž·áž€áŸ’ážŸáž¶` |
| `EP.FAM.TITLE` | `Family` | `ážŸáž˜áž¶áž‡áž·áž€áž‚áŸ’ážšáž½ážŸáž¶ážš` |
| `EP.FAM.SUBTITLE` | `Add or update your family members.` | `áž”áž“áŸ’ážáŸ‚áž˜ áž¬áž€áŸ‚áž”áŸ’ážšáŸ‚áž–áŸážáŸŒáž˜áž¶áž“ážŸáž˜áž¶áž‡áž·áž€áž‚áŸ’ážšáž½ážŸáž¶ážšážšáž”ážŸáŸ‹áž¢áŸ’áž“áž€áŸ”` |
| `EP.FAM.ADD` | `Add Family Member` | `áž”áž“áŸ’ážáŸ‚áž˜ážŸáž˜áž¶áž‡áž·áž€áž‚áŸ’ážšáž½ážŸáž¶ážš` |
| `EP.FAM.FULL_NAME` | `Full Name` | `áž‚áŸ„ážáŸ’ážáž“áž¶áž˜ áž“áž·áž„áž“áž¶áž˜` |
| `EP.FAM.RELATIONSHIP` | `Relationship` | `ážáŸ’ážšáž¼ážœáž‡áž¶` |
| `EP.FAM.DOB` | `Date of Birth:` | `ážáŸ’áž„áŸƒážáŸ‚áž†áŸ’áž“áž¶áŸ†áž€áŸ†ážŽáž¾ážáŸ–` |
| `EP.FAM.PHONE` | `Phone Number` | `áž›áŸážáž‘áž¼ážšážŸáŸáž–áŸ’áž‘` |
| `EP.REL.FATHER` | `Father` | `ážªáž–áž»áž€` |
| `EP.REL.MOTHER` | `Mother` | `áž˜áŸ’ážáž¶áž™` |
| `EP.REL.SIBLING` | `Sibling` | `áž”áž„áž”áŸ’áž¢áž¼áž“` |
| `EP.REL.SPOUSE` | `Spouse` | `áž”áŸ’ážáž¸ / áž”áŸ’ážšáž–áž“áŸ’áž’` |
| `EP.REL.CHILD` | `Child` | `áž€áž¼áž“` |
| `EP.ACTIONS.BACK` | `Back to previous` | `ážáŸ’ážšáž¡áž”áŸ‹áž€áŸ’ážšáŸ„áž™` |
| `EP.ACTIONS.SAVE_DRAFT` | `Save Draft` | `ážšáž€áŸ’ážŸáž¶áž‘áž»áž€áž–áŸ’ážšáž¶áž„` |
| `EP.ACTIONS.REVIEW_SUBMIT` | `Review and Submit` | `áž–áž·áž“áž·ážáŸ’áž™ áž“áž·áž„ážŠáž¶áž€áŸ‹ážŸáŸ’áž“áž¾` |
| `EP.ACTIONS.SAVE` | `Save` | `ážšáž€áŸ’ážŸáž¶áž‘áž»áž€` |
| `EP.ACTIONS.CANCEL` | `Cancel` | `áž”áŸ„áŸ‡áž”áž„áŸ‹` |
| `EP.ACTIONS.CONFIRM_SUBMIT` | `Confirm & Submit` | `áž”áž‰áŸ’áž‡áž¶áž€áŸ‹ áž“áž·áž„ážŠáž¶áž€áŸ‹ážŸáŸ’áž“áž¾` |
| `EP.REVIEW.TITLE` | `Review Profile Submission` | `áž–áž·áž“áž·ážáŸ’áž™áž–áŸážáŸŒáž˜áž¶áž“áž˜áž»áž“ážŠáž¶áž€áŸ‹ážŸáŸ’áž“áž¾` |
| `EP.VALIDATION.REQUIRED` | `This field is required.` | `ážáž˜áŸ’ážšáž¼ážœáž±áŸ’áž™áž”áŸ†áž–áŸáž‰áž–áŸážáŸŒáž˜áž¶áž“áž“áŸáŸ‡áŸ”` |
| `EP.VALIDATION.EMAIL` | `Please enter a valid email address.` | `ážŸáž¼áž˜áž”áž‰áŸ’áž…áž¼áž›áž¢áž¶ážŸáž™ážŠáŸ’áž‹áž¶áž“áž¢áŸŠáž¸áž˜áŸ‚áž›áž±áŸ’áž™áž”áž¶áž“ážáŸ’ážšáž¹áž˜ážáŸ’ážšáž¼ážœáŸ”` |
| `EP.FEEDBACK.DRAFT_SAVED` | `Draft saved successfully.` | `áž”áž¶áž“ážšáž€áŸ’ážŸáž¶áž‘áž»áž€áž–áŸ’ážšáž¶áž„ážŠáŸ„áž™áž‡áŸ„áž‚áž‡áŸáž™áŸ”` |
| `EP.FEEDBACK.SUBMITTED` | `Employee details submitted successfully.` | `áž”áž¶áž“ážŠáž¶áž€áŸ‹ážŸáŸ’áž“áž¾áž–áŸážáŸŒáž˜áž¶áž“áž”áž»áž‚áŸ’áž‚áž›áž·áž€ážŠáŸ„áž™áž‡áŸ„áž‚áž‡áŸáž™áŸ”` |
| `EP.FEEDBACK.ERROR` | `Could not save employee details. Please check your inputs.` | `áž˜áž·áž“áž¢áž¶áž…ážšáž€áŸ’ážŸáž¶áž‘áž»áž€áž–áŸážáŸŒáž˜áž¶áž“áž”áž»áž‚áŸ’áž‚áž›áž·áž€áž”áž¶áž“áž‘áŸáŸ”` |

## 8. Backend (Spring Boot â€” `hrms-ess-backend`)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|
| `GET /v1/employees/me/profile` | `EmployeeProfileController` | `EmployeeProfileService` + `JwtEmployeeResolver` | `EmployeeProfile` (`employee_profiles`), `EmployeeEducation` (`employee_educations`), `EmployeeFamilyMember` (`employee_family_members`) |
| `PUT /v1/employees/me/profile` | `EmployeeProfileController` | `EmployeeProfileService` | Replaces child `educations` & `familyMembers` collections atomically in `@Transactional` |
| `POST /v1/employees/me/profile/document` | `EmployeeProfileController` | `EmployeeProfileService.validateSupportingDocument(MultipartFile)` | Validates MIME (`application/pdf`, `image/jpeg`, `image/png`) & `size <= 5_242_880`, updates document metadata |

### Backend details
- **`application.yaml`:** Add `app.jwt.secret: ${JWT_SECRET:ardb-hrms-dev-jwt-secret-key-min-32-bytes-long}`, `app.auth.dev-fallback-employee-id: emp-0001`, and `spring.servlet.multipart.max-file-size: 10MB` / `max-request-size: 10MB` (so files > 5 MB reach `EmployeeProfileService` and return a clean `400 INVALID_DOCUMENT` JSON error!).
- **`V2__employee_profiles.sql`:** Creates `employee_profiles`, `employee_educations`, and `employee_family_members` and seeds records for `emp-0001` (`sok.dara` â€” matching `./ui/employee-profile.png`: `SINGLE`, `Nita123@gmail.com`, `BBA` degree, family members `Sok Visal` `FATHER`, `Chan Sreyneang` `MOTHER`, `Sokchan Ahliza` `SIBLING`) and `hr-0001` (`chan.bopha`).
- **`InvalidDocumentException` & `UnauthorizedException`:** Handled in `GlobalExceptionHandler` (`400 INVALID_DOCUMENT` and `401 UNAUTHORIZED`).

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|
| `hrms-ess-backend` | `src/main/resources/application.yaml` | Change (add `app.jwt.secret`, `app.auth.dev-fallback-employee-id`, multipart 10MB limit) |
| `hrms-ess-backend` | `src/main/resources/db/migration/V2__employee_profiles.sql` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/InvalidDocumentException.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/UnauthorizedException.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/common/GlobalExceptionHandler.java` | Change (handle `InvalidDocumentException` â†’ `400` and `UnauthorizedException` â†’ `401`) |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/auth/JwtEmployeeResolver.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfile.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeEducation.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeFamilyMember.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileRepository.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/dto/EmployeeProfileDtos.java` | Create (`MaritalStatus`, `ProfileStatus`, `FamilyRelationship`, `SupportingDocumentDto`, `EducationEntryDto`, `FamilyMemberEntryDto`, `SaveEmployeeProfileRequest`, `EmployeeProfileResponse`) |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileService.java` | Create |
| `hrms-ess-backend` | `src/main/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileController.java` | Create |
| `hrms-ess-backend` | `src/test/java/kh/com/ardb/hrms/ess/profile/EmployeeProfileControllerTest.java` | Create (`AC-EP-01..05`, `AC-EP-07..08`, `AC-EP-10..13`) |
| `employee-self-service-app` | `src/styles.scss` | Change (add `HRMSRD` Figma CSS tokens + `--mat-sys-*` Material 3 theme overrides from `docs/ui-design-system.md`) |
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
