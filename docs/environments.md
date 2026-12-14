# Environments

## API base URLs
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
| App | Command | URL |
|-----|---------|-----|
| hrms-host | `ng serve` | http://localhost:4200 (confirm) |
| training-app | `ng serve` | http://localhost:4201 |
| employee-self-service-app | `ng serve` | http://localhost:4203 |
| hrms-ess-backend | `mvn spring-boot:run` | http://localhost:8080 (proposed) |

## Open questions
- [ ] Base URL for the new `hrms-ess-backend` in each environment (same gateway or separate service?).
- [ ] How the ESS app switches from mock data to the real API (environment flag vs. interceptor).
