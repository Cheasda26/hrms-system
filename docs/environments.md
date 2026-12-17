# Environments

## API base URLs (remote environments)
| Environment | API base URL |
|-------------|--------------|
| Dev | `https://training-dev.ardb.com.kh/api` |
| Staging | `https://training-sta.ardb.com.kh/api` |
| Default (also production) | `https://staging.ardb.com.kh:8443/hrms-api-dev` |

> ⚠️ Production currently uses the default URL, which points to an `hrms-api-dev` path on the staging host. Worth confirming whether this is intentional.

## Remote app hosting (staging)
| Remote | URL |
|--------|-----|
| training-app | `https://staging.ardb.com.kh/hrmsTrainingMicro` |
| employee-self-service-app | `https://staging.ardb.com.kh/hrms-ess-micro` |

## Local development
| App / Service | Command | Local URL |
|---------------|---------|-----------|
| hrms-host | `npm start` (`ng serve`) | http://localhost:4200 |
| training-app | `npm start` (`ng serve`) | http://localhost:4201 |
| employee-self-service-app | `npm start` (`ng serve`) | http://localhost:4203 |
| hrms-host-backend | `.\mvnw.cmd spring-boot:run` | http://localhost:8080/api |
| hrms-training-backend | `.\mvnw.cmd spring-boot:run` | http://localhost:8081/api |
| hrms-ess-backend | `.\mvnw.cmd spring-boot:run` | http://localhost:8082/api |

## Backend database profiles
- **`dev` (default)**: H2 in-memory (`MODE=PostgreSQL`), Flyway enabled, H2 console at `/api/h2-console`.
- **`postgres`**: PostgreSQL via environment variables:
  - `DB_URL` (defaults to `jdbc:postgresql://localhost:5432/ardb_hrms_<host|training|ess>`)
  - `DB_USERNAME` (defaults to `postgres`)
  - `DB_PASSWORD` (defaults to `postgres`)

## Open questions
- [ ] Gateway routing for `hrms-host-backend`, `hrms-training-backend`, and `hrms-ess-backend` in staging/production (shared gateway path prefixes vs. separate hosts).
- [ ] How the ESS app switches from mock data to the real API (`environment.useMockData` flag vs. DI provider swap).
