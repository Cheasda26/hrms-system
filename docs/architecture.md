# Architecture

## Micro-frontends (Webpack Module Federation, manifest-based)

| App | Repo | Route in host | Local port | Exposes |
|-----|------|---------------|-----------|---------|
| hrms-host (`human_resources`) | hrms-host | `/` (shell) | 4200* | `AuthService` |
| training-app | training-app | `/training` | 4201 | `TrainingModule` |
| employee-self-service-app | employee-self-service-app | `/self-service` | 4203 | `SelfServiceModule` |

\* Host port assumed default — confirm.

The host loads remotes through a **manifest**; dev, staging and production each have their own manifest/remote URLs.

```mermaid
flowchart LR
  User --> Host["hrms-host (shell, auth, layout, menus)"]
  Host -- "/training" --> TA["training-app :4201 (TrainingModule)"]
  Host -- "/self-service" --> ESS["employee-self-service-app :4203 (SelfServiceModule)"]
  TA --> API["ARDB Spring Boot API"]
  ESS -- "mock data today" --> MOCK[(Mock data)]
  ESS -. "to be replaced by" .-> ESSAPI["hrms-ess-backend (Spring Boot)"]
  Host --> API
```

## Shared stack (all three apps)
Angular 20 · Angular Material/CDK · NgRx Store + DevTools · ngx-translate · Firebase push notifications · Azure Pipelines (CI/CD).
Host only: `Dockerfile` + `compose.yaml`, nginx mapping **8080 → 80**.

## Host
- Pages: login, forgot password, reset password, message-link (guarded by `AuthGuard` / `UnauthGuard`).
- Admin layout, dashboard, profile pages, 403 / 404 / 500 error pages.
- Core services: auth, config, alerts, notifications, HTTP interceptors.

## Training app (planned)
- Employee: training request workflow — request form, file upload + preview, PDF viewer, signature pad, view, approval.
- Master data: course types, institutes, locations, topics & majors, departments, reviewers.
- Admin: users, roles, role assignment, settings. Training lists, dashboard, Excel/CSV import/export with templates.

## Employee self-service app (current focus)
- Existing: layout, dashboard, home page. Routes file has placeholder comments (e.g. leave).
- Data source: **mock data** → to be replaced by `hrms-ess-backend` endpoints.
- Planned features: **attendance tracking**, **leave requests**, **leave approvals**.
