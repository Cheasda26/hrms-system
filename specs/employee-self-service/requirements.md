# Requirements — Employee Self-Service (ESS) Module

- **Status:** Draft
- **Feature code:** ESS
- **App(s):** employee-self-service-app
- **Source ticket:** ./ticket.md (derived from `Employee Self Service V2.pdf`)
- **Author:** spec-agent · **Approver:** <you>

## 1. Summary
The Employee Self-Service (ESS) module enables staff at the Agricultural and Rural Development Bank (ARDB) to independently manage key HR activities within the HRMS without manual HR intervention. Specifically, it covers three core workflows: updating personal, education, and family information (subject to HR review and approval), requesting official attestation letters/certificates (with HR stamping and PDF delivery), and completing exit interviews prior to an employee's final working day.

## 2. Actors & permissions
| Actor | Description | Permission key (proposed) |
|-------|-------------|---------------------------|
| Employee (Staff) | Submits personal information updates, downloads approved profiles/attestations, requests attestation letters, and completes exit interview questionnaires. | `ess.profile.update`, `ess.attestation.request`, `ess.exit_interview.submit` |
| Approver (HR Officer) | Receives notifications, previews/verifies and approves or rejects employee profile updates, prepares/uploads stamped attestations, reviews exit interviews, and exports reports. | `ess.profile.review`, `ess.attestation.manage`, `ess.exit_interview.review`, `ess.reports.export` |

## 3. User stories & acceptance criteria

### US-ESS-01 — Update Employee Information
**As an** Employee, **I want** to update my general, education, and family information and attach supporting documents, **so that** my HRMS profile remains accurate after HR verification.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-ESS-01 | WHEN an Employee navigates to `Update Employee Information`, modifies General Information, Education, or Family records, optionally attaches supporting documents (PDF, JPG, PNG; max 5 MB), and clicks `Review & Submit`, THE SYSTEM SHALL save the request as `Pending Approval` and notify HR. |
| AC-ESS-02 | WHEN an Employee clicks `Save Draft`, THE SYSTEM SHALL persist the incomplete changes without submitting them to HR. |
| AC-ESS-03 | WHEN an HR Officer previews a pending update request, verifies changed fields, and clicks `Approve`, THE SYSTEM SHALL automatically update the Employee Profile in HRMS, record the approval timestamp/approver, notify the Employee, and allow the Employee to print/export the Employee Profile as a PDF (Annex 001). |
| AC-ESS-04 | IF an HR Officer rejects a profile update request, THEN THE SYSTEM SHALL require a rejection comment/reason, update the request status to `Rejected`, notify the Employee with the reason, and enable the Employee to `Edit & Resubmit` or `Cancel Request`. |

### US-ESS-02 — HR Personal Information Update Report
**As an** HR Officer, **I want** to filter, search, view, and export personal information update requests, **so that** I can track pending, approved, and rejected updates across departments.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-ESS-05 | WHEN an HR Officer opens `ESS Management > Personal Info Update Requests`, THE SYSTEM SHALL display summary counts (`Total Requests`, `Pending HR Review`, `Approved Requests`, `Rejected Requests`) and a paginated table filterable by `Date From`, `Date To`, `Department`, and `Status`. |
| AC-ESS-06 | WHEN an HR Officer clicks `Export Excel`, THE SYSTEM SHALL download the filtered list of update requests as an Excel file. |

### US-ESS-03 — Request Attestation
**As an** Employee, **I want** to request official HR attestation letters online, **so that** I can download the stamped certificate once processed by HR.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-ESS-07 | WHEN an Employee selects an `Attestation Type` (Employment Letter KH/EN, Salary Certificate, Employment Verification Letter, or Recommendation Letter), chooses whether to include salary information (`Yes`/`No`), enters a required `Purpose`, optionally adds a note (max 500 characters), and clicks `Submit Request`, THE SYSTEM SHALL auto-generate the `Request Date`, set the status to `Pending`/`Processing`, and notify HR. |
| AC-ESS-08 | WHEN an HR Officer reviews the request, uploads the final stamped attestation PDF (max 10 MB), and clicks `Upload & Approve`, THE SYSTEM SHALL change the status to `Approved`, notify the Employee, and enable direct PDF download from HRMS. |
| AC-ESS-09 | IF an HR Officer clicks `Reject Request`, THEN THE SYSTEM SHALL require a rejection reason, set the status to `Rejected`, and notify the Employee accordingly. |
| AC-ESS-10 | WHEN an HR Officer views `Certificate Requests`, THE SYSTEM SHALL allow filtering by `Date From`, `Date To`, `Certificate Type`, `Department`, and `Employee Name`, and exporting via `Export Excel` or `Export PDF`. |

### US-ESS-04 — Fill Exit Interview
**As a** departing Employee, **I want** to complete an exit interview form before my last working day, **so that** I can share structured feedback about my experience at ARDB.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-ESS-11 | WHEN HR marks an employee as inactive/resigning, THE SYSTEM SHALL activate the `Exit Interview Form` for that employee with auto-generated employee details (`Employee Name`, `Employee ID`, `Position`, `Department`, `Division`, `Employment Date`, `Ending Date`). |
| AC-ESS-12 | WHEN the Employee selects one or more `Reasons for Leaving`, rates all 13 `Working Condition and Environment` items (`Very Good`, `Good`, `Medium`, `Weak`, `Very Weak`), enters `About ARDB` responses and recommendations, and clicks `Submit Exit Interview`, THE SYSTEM SHALL record the submission and notify HR. |
| AC-ESS-13 | WHEN an HR Officer opens a submitted exit interview from the dashboard notification, THE SYSTEM SHALL allow HR to review the responses, click `Approve`, and export the form as a PDF/report (Annex 002). |

## 4. Data
| Entity / field | Type | Required | Rules / validation |
|----------------|------|----------|--------------------|
| **Personal Info Update Request** | | | |
| General Information (`Marital Status`, `Personal Email`, `Current Address`, `Permanent Address`, `Phone Number`, `Emergency Contact`) | Object / Strings | Yes | Valid email/phone formats; diff view shown to HR |
| Education (`Degree`, `Major`, `Institution`, `Start/End Date`, `Location`) | Array of Objects | No | Supports adding/editing multiple entries |
| Family (`Name`, `Gender`, `Date of Birth`, `Relationship`, `Phone`, `Address`) | Array of Objects | No | Supports adding/editing multiple family members |
| Supporting Document (per section) | File | No | Accepted formats: `PDF`, `JPG`, `PNG`; max size: `5 MB` |
| HR Comment / Rejection Reason | String | Conditional | Required when status is set to `Rejected` |
| **Attestation Request** | | | |
| `Attestation Type` | Enum | Yes | `Employment Letter (KH)`, `Employment Letter (EN)`, `Salary Certificate`, `Employment Verification Letter`, `Recommendation Letter` |
| `Include Salary Information` | Boolean (`Yes`/`No`) | Yes | Radio selection |
| `Purpose` | String | Yes | Free text (e.g., Visa Application) |
| `Request Date` | Date | Auto | System-generated on submission |
| `Additional Note` | String | No | Max `500` characters |
| `Stamped Attestation PDF` | File | Conditional | Accepted format: `PDF`; max size: `10 MB`; required on `Upload & Approve` |
| **Exit Interview** | | | |
| Employee Header (`Name`, `ID`, `Position`, `Department/Branch`, `Division`, `Employment Date`, `Ending Date`) | Read-only Strings / Dates | Auto | Auto-populated from HRMS |
| `Reasons for Leaving` | Multi-select Enum + String | Yes | Salary & benefit, Career change/experience, Health problem, Family condition, Own business, Further study, Relocation/distance, Non-renewal of contract, Other (free text) |
| `Working Condition & Environment` (13 items) | Rating Matrix | Yes | Scale: `Very Good`, `Good`, `Medium`, `Weak`, `Very Weak` (Salary, Benefits package, Working Environment, Management & Leadership, Standard of work, Company Vision, Type of work, Career growth, Capacity Building, Employee Recognition, Employee welfare, Co-worker relationships, Colleague vs Management relationships) |
| `About ARDB` (2 open questions) & `Recommendations` | Textarea | No | Free-text responses matching Annex 002 |

## 5. Non-functional
- **i18n:** all text via ngx-translate keys, in every language file (Khmer and English language switcher shown in top navigation).
- **Accessibility / responsive:** Forms, tables, and modal previews must support keyboard navigation and responsive desktop/tablet layouts; clear status badges (color + text/icon) for `Pending`, `Processing`, `Approved`, and `Rejected`.
- **Performance:** Paginated HR tables (e.g., 10 entries per page default), client-side file size/type validation prior to upload, and async Excel/PDF export generation.

## 6. Out of scope
- Manual HR creation of employee records or editing of non-ESS HR modules (Leave, Attendance, Payslip, Tax Document, Evaluation Staff Competency, Reset User).
- Digital e-signature / automated cryptographic stamping (HR prints, physically stamps, and uploads the scanned PDF manually).

## 7. Open questions
- [ ] For **Update Employee Information**, should supporting documents be mandatory for specific changes (e.g., Marriage Certificate for Marital Status change, degree certificate for Education) despite being labeled `(Optional)` in the UI mockup? — *asked by spec-agent*
- [ ] For **Request Attestation**, should `Include Salary Information` be hidden or disabled when the user selects `Salary Certificate`? — *asked by spec-agent*
- [ ] For **Exit Interview**, is the employee allowed to edit the form after clicking `Submit Exit Interview`, or is it locked immediately upon submission? — *asked by spec-agent*
- [ ] Should the **Exit Interview** PDF export (Annex 002) also support bulk Excel/CSV export for HR management analytics, and what fields should be anonymized? — *asked by spec-agent*