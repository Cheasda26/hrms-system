# Application & Backend Repositories

All three Angular 20 micro-frontends and their three Spring Boot 4.2 (Java 25) backend services live here, each with its own independent Git repository and a copy of `AGENTS.md` at its root:

## Micro-frontends (Angular 20)

| Directory | MF Name | Exposes | Host Route | Port |
|-----------|---------|---------|------------|------|
| `hrms-host/` | `human_resources` | `./AuthService` | `/` (shell) | `4200` |
| `training-app/` | `training-app` | `./TrainingModule` | `/training` | `4201` |
| `employee-self-service-app/` | `employee-self-service-app` | `./SelfServiceModule` | `/self-service` | `4203` |

## Backends (Spring Boot 4.2 · Java 25)

| Directory | Package | Paired Frontend | Base URL (local) | Port |
|-----------|---------|-----------------|------------------|------|
| `hrms-host-backend/` | `kh.com.ardb.hrms.host` | `hrms-host` | `http://localhost:8080/api` | `8080` |
| `hrms-training-backend/` | `kh.com.ardb.hrms.training` | `training-app` | `http://localhost:8081/api` | `8081` |
| `hrms-ess-backend/` | `kh.com.ardb.hrms.ess` | `employee-self-service-app` | `http://localhost:8082/api` | `8082` |

### Shared backend stack
- Java 25 LTS (compiled via Maven Wrapper `./mvnw.cmd`, compatible with JDK 25+)
- Spring Boot 4.2 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `spring-boot-starter-actuator`)
- Flyway database migrations (`src/main/resources/db/migration/V1__baseline.sql`)
- Database profiles:
  - `dev` (default): H2 in-memory (`MODE=PostgreSQL`), H2 console at `/api/h2-console`
  - `postgres`: PostgreSQL (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`)
- OpenAPI 3 / Swagger UI (`springdoc-openapi` at `/api/swagger-ui.html` and `/api/v3/api-docs`)
- Standard `ApiError` (`{ code, message }`) matching `specs/_templates/api.openapi.yaml`, CORS enabled for ports `4200`, `4201`, `4203`, and versioned endpoints under `/v1/...` (`GET /api/v1/system/status`).

## Running locally

### Backends
```powershell
# Ensure JAVA_HOME points to JDK 25+ (e.g. C:\Program Files\Java\jdk-27.0.1.1)
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'

# Run with H2 in-memory (default 'dev' profile)
cd app/hrms-ess-backend
.\mvnw.cmd spring-boot:run

# Run against PostgreSQL ('postgres' profile)
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

### Micro-frontends
```powershell
# Terminal 1 — Employee Self-Service remote (:4203)
cd app/employee-self-service-app
npm start

# Terminal 2 — Training remote (:4201)
cd app/training-app
npm start

# Terminal 3 — Host shell (:4200)
cd app/hrms-host
npm start
```

## Building and testing

```powershell
# Frontend
cd app/<frontend-name>
npm run build
npm test

# Backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'
cd app/<backend-name>
.\mvnw.cmd verify
```
