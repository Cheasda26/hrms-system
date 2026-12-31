# Requirements — Employee Profile (Employee Details)

- **Status:** Approved
- **Feature code:** EP
- **App(s):** employee-self-service-app (`app/employee-self-service-app`), hrms-ess-backend (`app/hrms-ess-backend`)
- **Source ticket:** ./ticket.md
- **UI references:** ./ui/employee-profile.png · ../../../docs/ui-design-system.md
- **Author:** spec-agent · **Approver:** <you>

## 1. Summary
Allows authenticated ARDB employees (and HR users) to **view** their own personal profile details in `employee-self-service-app` (`/self-service/profile`, tab `My Profile`), loaded from `hrms-ess-backend` (`GET /v1/employees/me/profile`). Styled with the `HRMSRD` Figma design tokens (`docs/ui-design-system.md`) and matching `./ui/employee-profile.png`, the screen organizes employee details into three collapsible read-only cards — **General Information** (including attached supporting document metadata), **Education**, and **Family**.

> **Change 2026-12-30 (requested by stakeholder):** `/self-service/profile` (`My Profile`) is now strictly **read-only** for all users (both `EMPLOYEE` and `HR`). Editing employee info (General Information, Supporting Document upload, Education, Family, Save Draft / Review and Submit) moves to the HR-only employee edit screen under `/self-service/employees/:employeeId` (see `../employee-list/requirements.md`, `AC-EL-30..32`). Backend profile mutation endpoints (`PUT /v1/employees/me/profile`, `POST /v1/employees/me/profile/document`) require the `HR` role (`403 Forbidden` for non-HR).

## 2. Actors & permissions
| Actor | Description | Permission key |
|-------|-------------|----------------|
| Employee | Views their own General Information, Education degrees, Family members, and supporting document metadata on `/self-service/profile` (read-only). Cannot edit or upload documents. | `ESS_VIEW` (role `EMPLOYEE`) |
| HR | Views their own profile on `/self-service/profile` (read-only); edits any employee's info (including their own) via `/self-service/employees/:employeeId`. | `ESS_VIEW`, `ESS_APPROVE` (role `HR`) |

## 3. User stories & acceptance criteria

### US-EP-01 — Load and edit General Information & supporting document
**As an** Employee, **I want** to view and update my contact, marital, and address details and attach a supporting document, **so that** HR has accurate personal records on file.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-EP-01 | WHEN an authenticated user navigates to `/self-service/profile` (or clicks the Profile tab in `EssLayoutComponent`), THE SYSTEM SHALL dispatch an NgRx load action calling `GET /v1/employees/me/profile` on `hrms-ess-backend` and populate the General Information form, Education list, and Family list. |
| AC-EP-02 | WHEN `hrms-ess-backend` runs its Flyway migrations, THE SYSTEM SHALL seed sample employee profile, education, and family records for the seeded demo accounts (`emp-0001` `sok.dara` and `hr-0001` `chan.bopha`). |
| AC-EP-03 | IF `personalEmail` is not a valid email format or required General Information fields (`maritalStatus`, `phoneNumber`, `currentAddress`, `permanentAddress`) are invalid when submitting, THEN THE SYSTEM SHALL block submission and show translated validation errors inside Angular Material `<mat-error>` elements. |
| AC-EP-04 | WHEN the user selects or drops a file into the **Attach Supporting Document** upload area (using `MatButton` / CDK drag-or-file trigger + `MatChip` / `MatListItem` attachment summary and `MatProgressBar`), THE SYSTEM SHALL accept `PDF`, `JPG`, or `PNG` files up to `5 MB` and display the selected file name/size. |
| AC-EP-05 | IF the user selects or drops a file with an unsupported type (not `PDF`/`JPG`/`PNG`) or size greater than `5 MB`, THEN THE SYSTEM SHALL reject the file and display a translated error message styled with `--hrms-status-error` (`#DC2626`). |

### US-EP-02 — Manage Education history
**As an** Employee, **I want** to add, edit, and delete my academic degrees, **so that** my qualification records stay up to date.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-EP-06 | WHEN the profile loads, THE SYSTEM SHALL display each education record inside the collapsible **Education** `MatExpansionPanel` using `MatCard` / `MatList` with a `mat-card-avatar` / `MatChip` abbreviation badge (e.g. `BBA`), degree title, major, institution name, and graduation month/year. |
| AC-EP-07 | WHEN the user clicks `+ Add New Degree` (`button[mat-stroked-button]`) and submits a valid `MatDialog` form (`degreeCode`, `degreeTitle`, `major`, `institution`, `graduatedMonthYear`), THE SYSTEM SHALL add the new degree entry to the NgRx profile state and render it in the Education list. |
| AC-EP-08 | WHEN the user clicks the Edit or Delete `button[mat-icon-button]` on an existing degree item, THE SYSTEM SHALL update the edited degree via `MatDialog` or remove the degree entry from the Education list in NgRx state. |

### US-EP-03 — Manage Family members
**As an** Employee, **I want** to add, edit, and delete family member records, **so that** my dependents and emergency family contacts are recorded accurately.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-EP-09 | WHEN the profile loads, THE SYSTEM SHALL display each family member inside the collapsible **Family** `MatExpansionPanel` using `MatCard` / `MatList` with a `mat-card-avatar` initials avatar, full name, translated `MatChip` relationship badge (`Father`, `Mother`, `Sibling`, `Spouse`, `Child`), formatted Date of Birth, and phone number. |
| AC-EP-10 | WHEN the user clicks `+ Add Family Member` (`button[mat-stroked-button]`) and submits a valid `MatDialog` form (`fullName`, `relationship` `MatSelect`, `dateOfBirth` `MatDatepicker`, `phoneNumber`), THE SYSTEM SHALL add the family member to the NgRx profile state and render it in the Family list. |
| AC-EP-11 | WHEN the user clicks the Edit or Delete `button[mat-icon-button]` on an existing family member item, THE SYSTEM SHALL update the edited family member via `MatDialog` or remove it from the Family list in NgRx state. |

### US-EP-04 — Save Draft, Review & Submit, and navigate back
**As an** Employee, **I want** to save my changes as a draft or review and submit my completed profile, **so that** I don't lose work in progress before final submission.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-EP-12 | WHEN the user clicks `Save Draft` (`button[mat-stroked-button]`), THE SYSTEM SHALL send `PUT /v1/employees/me/profile` with `status: "DRAFT"` (including General Information, Education list, Family list, and supporting document metadata) and display a translated draft-saved notification via `MatSnackBar`. |
| AC-EP-13 | WHEN the user clicks `Review and Submit` (`button[mat-flat-button]`) with a valid form and confirms in the `MatDialog` review modal, THE SYSTEM SHALL send `PUT /v1/employees/me/profile` with `status: "SUBMITTED"` and display a translated submission-success notification via `MatSnackBar`. |
| AC-EP-14 | WHEN the user clicks `Back to previous` (`button[mat-stroked-button]`), THE SYSTEM SHALL navigate back to `/self-service/home`. |

### US-EP-05 — Read-only My Profile & HR-only edit enforcement (2026-12-30)
**As the** bank, **I want** `/self-service/profile` (`My Profile`) to be view-only for employees and all profile edits restricted to HR, **so that** employee master data can only be modified by authorized HR staff.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-EP-15 | WHEN any authenticated user (`EMPLOYEE` or `HR`) opens `/self-service/profile`, THE SYSTEM SHALL display General Information, attached supporting document metadata (name/size if present), Education, and Family in strictly read-only mode with no `Edit General Info` button, no document upload/remove controls, no Add/Edit/Delete Education or Family controls, and no `Save Draft` or `Review and Submit` buttons. |
| AC-EP-16 | IF a request to `PUT /v1/employees/me/profile` or `POST /v1/employees/me/profile/document` has a missing/invalid/expired token, THEN THE SYSTEM SHALL return `401 Unauthorized`; IF a valid token lacks the `HR` role, THEN THE SYSTEM SHALL return `403 Forbidden`. |

## 4. Data
| Entity / field | Type | Required | Rules / validation |
|----------------|------|----------|--------------------|
| `EmployeeProfile.employeeId` | `string` | Yes | Identified from bearer JWT `sub` (defaults to `emp-0001` in standalone dev mock/fallback) |
| `EmployeeProfile.maritalStatus` | `'SINGLE' \| 'MARRIED' \| 'DIVORCED' \| 'WIDOWED'` | Yes | Non-null enum |
| `EmployeeProfile.phoneCountryCode` | `string` | Yes | Default `'+855'` |
| `EmployeeProfile.phoneNumber` | `string` | Yes | Digits/spaces, `6..20` chars |
| `EmployeeProfile.personalEmail` | `string` | Yes | Valid email format, max `150` chars |
| `EmployeeProfile.emergencyCountryCode` | `string` | Yes | Default `'+855'` |
| `EmployeeProfile.emergencyPhone` | `string` | Yes | Digits/spaces, `6..20` chars |
| `EmployeeProfile.currentAddress` | `string` | Yes | Non-blank, max `500` chars |
| `EmployeeProfile.permanentAddress` | `string` | Yes | Non-blank, max `500` chars |
| `EmployeeProfile.supportingDocument` | `{ fileName, contentType, sizeBytes } \| null` | No | Allowed MIME types: `application/pdf`, `image/jpeg`, `image/png`; `sizeBytes <= 5_242_880` (`5 MB`) |
| `EmployeeProfile.status` | `'DRAFT' \| 'SUBMITTED'` | Yes | Workflow state |
| `EducationEntry` (`id?`, `degreeCode`, `degreeTitle`, `major`, `institution`, `graduatedMonthYear`) | Child collection (`employee_educations`) | Yes (when adding) | `degreeCode` `1..6` uppercase chars (e.g. `BBA`), `graduatedMonthYear` e.g. `May 2018` |
| `FamilyMemberEntry` (`id?`, `fullName`, `initials`, `relationship`, `dateOfBirth`, `phoneNumber`) | Child collection (`employee_family_members`) | Yes (when adding) | `relationship` in `'FATHER' \| 'MOTHER' \| 'SIBLING' \| 'SPOUSE' \| 'CHILD'`, ISO `dateOfBirth` |

## 5. Non-functional
- **Angular Material-First UI (`AGENTS.md` Rule 2 & `docs/ui-design-system.md` Section 5):** Must build the screen with Angular 20 standalone components and Angular Material components — specifically `MatAccordion` + `MatExpansionPanel` for the 3 collapsible sections (**General Information**, **Education**, **Family**), `MatFormField` (`appearance="outline"`, `matPrefix` `+855`, `mat-error`), `MatInput`, `MatSelect`, `MatDatepicker` (`provideNativeDateAdapter()`), `MatCard` / `MatList`, `MatChipSet` / `MatChip`, `MatButton` / `MatIconButton` (`mat-flat-button`, `mat-stroked-button`, `mat-icon-button`), `MatDialog`, `MatProgressBar`, and `MatSnackBar`. Do not recreate cards, buttons, inputs, chips, or modals with raw HTML and custom SCSS.
- **Material 3 Theme & Minimal SCSS:** Map the `HRMSRD` Figma tokens (`#006837` primary, `#F5F7FA` background, `#FFFFFF` surface, `#E2E8F0` outline, `#DC2626` error, `16px` card radius) to `--mat-sys-*` CSS variables in `src/styles.scss`. Component `.scss` files must contain **layout grid/flex spacing only** (`< 1.5 kB`).
- **State management:** Profile data, Education entries, Family entries, saving/loading status, and errors must be managed in **NgRx** (`AGENTS.md` Rule 2).
- **i18n:** All labels, relationship badges, marital statuses, dialog titles, buttons, and validation errors must exist in both `app/employee-self-service-app/public/assets/i18n/en.json` and `km.json`.

## 6. Out of scope
- HR side-by-side approval queue for submitted profile edits (can be added as a separate HR profile-approval ticket if needed).
- Cloud object-storage (S3/Azure Blob) integration for supporting documents (v1 stores validated file metadata / multipart upload in `hrms-ess-backend`).

## 7. Open questions
- None blocking — ready for review and approval.
