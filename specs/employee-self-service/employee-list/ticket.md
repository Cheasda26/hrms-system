# Ticket — Consolidated Employee List and Details

- **Feature code:** EL
- **App:** employee-self-service-app
- **Priority:** High

## What I want
Bring the employee list and employee detail experience together at `/self-service/employees`
in one HR-only area with `Employees` and `Employee Details` tabs. Present the Employees tab
as a clean, responsive table inspired by the supplied reference image and consistent with
the existing ARDB HRMS design. Keep the existing job-summary columns. Provide a row action
menu with View, Edit, and Delete. View opens the selected employee in the Employee Details
tab, Edit opens the existing job-field editing form, and Delete requires confirmation.
Employee profile data remains viewable and editable from Employee Details.

## Known constraints / notes
- Keep the existing `/v1/employees` and `/v1/employees/{employeeId}` API contracts; the list
  continues to use employee job-summary data.
- Remove the employee directory from Dashboard; the combined tabs are available from the
  Employees navigation item.
- The list and details experience is HR-only.
- Preserve search, filters, pagination, list context, CRUD behavior, and profile editing.
- Use Angular Material, ngx-translate, and the shared HRMS UI design tokens.
- Requirements are being revised from the approved Employee List and Detail feature; obtain
  approval before changing feature code.

## References
- User-provided employee-list table and row-action reference image.
- User-provided Employees / Employee Details tab reference image.
- [Shared UI design system](../../../docs/ui-design-system.md).
