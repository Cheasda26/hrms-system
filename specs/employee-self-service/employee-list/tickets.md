# Ticket — Employee List and Detail

- **Feature code:** EL
- **App:** employee-self-service-app (`/self-service`), hrms-ess-backend
- **Priority:** High

## What I want
HR can see a list of employees, open one, and check their details.

## Scope
- List columns: employee code, full name, position, department, branch.
- Search by name or code. Filter by department and branch.
- Server-side pagination, 10 rows per page.
- Detail page: job information, general information, education, family.
- Read-only. No adding, editing, deleting, approving or exporting.

## Access
- Only the HR role. The backend returns 403 to everyone else.
- The Employees tab is hidden from non-HR users, and the route is guarded.
- Requests without a valid token get 401, with no dev fallback on these endpoints.

## Data
- The ESS database needs employee code, full name, position, department,
  branch, work email and join date. Add them in a new Flyway migration.
- Seed at least 15 employees so search and pagination can be tested.
- Employees with no profile details still appear, with an empty state.

## Reuse
- Join the new `employees` table to `employee_profiles` on `employee_id`.
- Reuse `EmployeeProfileService.getProfile` mapping and its response DTO for detail.
- Separate read-only detail page and NgRx state from `/self-service/profile`.
- Do not change the behavior of the existing `/me/profile` endpoints.

## Out of scope
- Viewing uploaded documents (files aren't stored yet).
- Syncing employees with host login accounts.

## References
- `specs/employee-self-service/employee-profile/`
- `app/employee-self-service-app/src/app/self-service/mock/employee.mock.ts`