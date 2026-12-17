# Ticket — Employee Profile (Employee Details)

- **Feature code:** EP
- **App:** employee-self-service-app (`/self-service/profile`) + hrms-ess-backend (`:8082/api`)
- **Priority:** P1
- **Depends on:** home-screen (`HS` — federated `AuthService` provides logged-in user identity/role)

## What I want
Authenticated employees (and HR) can view and update an employee's personal details inside `employee-self-service-app`, matching the Figma screen (`./ui/employee-profile.png`):
1. **General Information:** Marital Status, Phone Number (`+855`), Personal Email, Emergency Contact (`+855`), Current Address, Permanent Address, and Attach Supporting Document (PDF/JPG/PNG up to 5 MB).
2. **Education:** View list of degrees (abbreviation badge e.g. `BBA`, degree title, major, university, graduation month/year) with `+ Add New Degree`, Edit, and Delete actions.
3. **Family:** View list of family members (initials avatar, full name, relationship badge e.g. `Father`/`Mother`/`Sibling`, Date of Birth, phone number) with `+ Add Family Member`, Edit, and Delete actions.
4. **Submission actions:** `Back to previous`, `Save Draft`, and `Review and Submit`.

## Decisions (resolved before spec)
- [x] **Placement:** Separate feature `EP` inside `employee-self-service-app` (`/self-service/profile`), reachable from the host shell's left icon rail and ESS navigation.
- [x] **v1 Scope:** Full View + Edit (General Information form, Add/Edit/Delete Education & Family entries, supporting document upload metadata/file handling, Save Draft & Review/Submit).
- [x] **Backend:** Real endpoints in `hrms-ess-backend` under `/v1/employees/me/profile` (replacing `employee.mock.ts` for profile details) with Flyway-seeded sample profile, education, and family records.
- [x] **UI & Styling:** Must follow `docs/ui-design-system.md` (ARDB Green `#006837`, `#F5F7FA` canvas, `#FFFFFF` cards, `16px` card radius, Figma typography scale) and `ui/employee-profile.png`.

## References
- `./ui/employee-profile.png`
- `docs/ui-design-system.md`
- `app/employee-self-service-app/src/app/self-service/mock/employee.mock.ts`
- `app/employee-self-service-app/src/app/self-service/self-service.routes.ts`
- `app/hrms-ess-backend/`
