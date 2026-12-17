# Ticket — Leave Request

- **Feature code:** LR
- **App:** employee-self-service-app (`/self-service`)
- **Priority:** TBD

## What I want
Employees can submit leave requests from the self-service app and track their status.

## Known constraints / notes
- ESS currently uses mock data; this feature should be designed against the Spring Boot backend contract.
- Routes file already has a placeholder comment for leave.

## To decide before spec
- [ ] Leave types and balances (where do they come from?)
- [ ] Half-day / hourly leave?
- [ ] Attachments (e.g. medical certificate)?
- [ ] Cancel / edit after submission?
- [ ] Notifications (Firebase push) on status change?

## References
- `app/employee-self-service-app/src/app/self-service/mock/employee.mock.ts`
- `app/employee-self-service-app/src/app/self-service/self-service.routes.ts`
- `app/hrms-ess-backend/`
