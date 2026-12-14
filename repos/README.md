# Code repositories

The three Angular 20 micro-frontend repositories are scaffolded here (each with its own independent git history and a copy of `AGENTS.md` at its root):

| Directory | MF Name | Exposes | Host Route | Port |
|-----------|---------|---------|------------|------|
| `hrms-host/` | `human_resources` | `./AuthService` | `/` (shell) | `4200` |
| `training-app/` | `training-app` | `./TrainingModule` | `/training` | `4201` |
| `employee-self-service-app/` | `employee-self-service-app` | `./SelfServiceModule` | `/self-service` | `4203` |
| `hrms-ess-backend/` | — | — | — | `8080` (planned) |

## Shared frontend stack
- Angular 20 (standalone components; only `SelfServiceModule` and `TrainingModule` remain federated `NgModule` entry points)
- Webpack Module Federation (`@angular-architects/module-federation`, manifest-based in `hrms-host/public/mf.manifest*.json`)
- Angular Material & CDK (`@angular/material`, `@angular/cdk`)
- NgRx Store, Effects & Store DevTools (`@ngrx/store`, `@ngrx/effects`, `@ngrx/store-devtools`)
- `ngx-translate` (`en` and `km` translation files under `public/assets/i18n/`, merged across remotes via `RemoteI18nService`)

## Running locally

Start the remotes and the host in separate terminals:

```powershell
# Terminal 1 — Employee Self-Service remote (:4203)
cd repos/employee-self-service-app
npm start

# Terminal 2 — Training remote (:4201)
cd repos/training-app
npm start

# Terminal 3 — Host shell (:4200)
cd repos/hrms-host
npm start
```

## Building and testing

Each app runs headless Karma/Jasmine tests and production Webpack Module Federation builds:

```powershell
cd repos/<app-name>
npm run build
npm test
```

## Backend (`hrms-ess-backend/`)

`hrms-ess-backend/` is the planned Spring Boot service that will replace the ESS mock data (`src/app/self-service/mock/employee.mock.ts`). Per `AGENTS.md`, it will be scaffolded only once the first feature's `design.md` and `api.openapi.yaml` contract are `Approved`.
