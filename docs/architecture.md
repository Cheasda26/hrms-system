# Architecture

## Micro-frontends (Webpack Module Federation, manifest-based)

| App | Directory | Route in host | Local port | Exposes |
|-----|-----------|---------------|-----------|---------|
| hrms-host (`human_resources`) | `app/hrms-host` | `/` (shell) | `4200` | `AuthService` |
| training-app | `app/training-app` | `/training` | `4201` | `TrainingModule` |
| employee-self-service-app | `app/employee-self-service-app` | `/self-service` | `4203` | `SelfServiceModule` |

## Backend services (Spring Boot 4.2 · Java 25)

| Service | Directory | Paired frontend | Local port | Context path |
|---------|-----------|-----------------|------------|--------------|
| hrms-host-backend | `app/hrms-host-backend` | `hrms-host` | `8080` | `/api` |
| hrms-training-backend | `app/hrms-training-backend` | `training-app` | `8081` | `/api` |
| hrms-ess-backend | `app/hrms-ess-backend` | `employee-self-service-app` | `8082` | `/api` |

The host loads remotes through a **manifest**; dev, staging and production each have their own manifest/remote URLs.

```mermaid
flowchart LR
  User --> Host["hrms-host :4200 (shell, auth, layout, menus)"]
  Host -- "/training" --> TA["training-app :4201 (TrainingModule)"]
  Host -- "/self-service" --> ESS["employee-self-service-app :4203 (SelfServiceModule)"]
  Host --> HostAPI["hrms-host-backend :8080 (/api/v1/...)"]
  TA --> TrainAPI["hrms-training-backend :8081 (/api/v1/...)"]
  ESS -- "mock data today" --> MOCK[(Mock data)]
  ESS -. "replaces mock per spec" .-> ESSAPI["hrms-ess-backend :8082 (/api/v1/...)"]
  HostAPI --> PG[(PostgreSQL / H2 dev)]
  TrainAPI --> PG
  ESSAPI --> PG
```

## Shared frontend stack (all three apps)
Angular 20 · Angular Material/CDK · NgRx Store + DevTools · ngx-translate · Firebase push notifications · Azure Pipelines (CI/CD).
Host only: `Dockerfile` + `compose.yaml`, nginx mapping **8080 → 80**.

## Shared backend stack (all three services)
Java 25 LTS · Spring Boot 4.2 · Spring WebMVC · Spring Data JPA · Bean Validation · Flyway · PostgreSQL (`postgres` profile) + H2 in-memory (`dev` profile, `MODE=PostgreSQL`) · Springdoc OpenAPI (`/api/swagger-ui.html`) · Actuator (`/api/actuator/health`).

## Host
- Pages: login, forgot password, reset password, message-link (guarded by `authGuard` / `unauthGuard`).
- Admin layout, dashboard, profile pages, 403 / 404 / 500 error pages.
- Core services: auth, config, alerts, notifications, HTTP interceptors.

## Training app (planned)
- Employee: training request workflow — request form, file upload + preview, PDF viewer, signature pad, view, approval.
- Master data: course types, institutes, locations, topics & majors, departments, reviewers.
- Admin: users, roles, role assignment, settings. Training lists, dashboard, Excel/CSV import/export with templates.

## Employee self-service app (current focus)
- Existing: layout, dashboard, home page. Routes file has placeholder comments (LR, LA, AT).
- Data source: **mock data** → replaced per feature by `hrms-ess-backend` endpoints once each feature's OpenAPI contract is approved.
- Planned features: **attendance tracking**, **leave requests**, **leave approvals**.
