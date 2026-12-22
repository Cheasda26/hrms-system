# hrms-host-backend

Spring Boot 4.2 (Java 25) backend for the `hrms-host` shell application (authentication, users, roles, and permissions).

- **Local port:** `8080` (`http://localhost:8080/api`)
- **Swagger UI:** `http://localhost:8080/api/swagger-ui.html`
- **Status endpoint:** `GET http://localhost:8080/api/v1/system/status`
- **Actuator health:** `GET http://localhost:8080/api/actuator/health`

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
