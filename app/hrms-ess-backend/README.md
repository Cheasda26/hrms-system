# hrms-ess-backend

Spring Boot 4.2 (Java 25) backend for `employee-self-service-app` (profile, leave requests, leave approvals, and attendance tracking).

- **Local port:** `8082` (`http://localhost:8082/api`)
- **Swagger UI:** `http://localhost:8082/api/swagger-ui.html`
- **Status endpoint:** `GET http://localhost:8082/api/v1/system/status`
- **Actuator health:** `GET http://localhost:8082/api/actuator/health`

> Feature endpoints are added only once each feature's `design.md` and `api.openapi.yaml` contract are `Approved` (see `AGENTS.md`).

## Run & verify

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'
.\mvnw.cmd spring-boot:run
.\mvnw.cmd verify
```

To run against PostgreSQL instead of the default H2 in-memory `dev` profile:
```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=postgres"
```
