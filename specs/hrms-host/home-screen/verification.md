# Verification — Home Screen

- **Verifier:** verifier-agent · **Date:** 2026-12-21
- **Commit / branch:**
  - `app/hrms-host`: branch `feat/hs-home-screen` (`28d8155`..`2f496d9`)
  - `app/hrms-host-backend`: branch `feat/hs-home-screen` (`4944f96`..`f8c27a9`)

## Build & test
| App / Service | Build (`ng build` / `mvnw package`) | Test (`ng test` / `mvnw verify`) |
|---------------|-------------------------------------|----------------------------------|
| `app/hrms-host` | **PASS** (`remoteEntry.js` `human_resources` bundle generated, exit `0`) | **PASS** (`20 / 20` headless Karma/Jasmine specs) |
| `app/hrms-host-backend` | **PASS** (Java 25 compile + Spring Boot 4.2 repackage, exit `0`) | **PASS** (`9 / 9` JUnit 5 + MockMvc + Flyway H2 PostgreSQL-mode tests) |

## Acceptance criteria
| AC | Test(s) | Result | Notes |
|----|---------|--------|-------|
| `AC-HS-01` | `AuthControllerTest.AC_HS_01_shouldAuthenticateValidCredentialsAndReturnJwtAndProfile`, `auth.effects.spec.ts` (`AC-HS-01`), `login.page.spec.ts` (`AC-HS-01`) | **PASS** | Verifies `POST /v1/auth/login`, JWT signing, session storage, and navigation to `/` |
| `AC-HS-02` | `AuthControllerTest.AC_HS_02_shouldReturn401ForInvalidPasswordOrUnknownUser`, `auth.effects.spec.ts` (`AC-HS-02`), `login.page.spec.ts` (`AC-HS-02`) | **PASS** | Verifies `401 INVALID_CREDENTIALS` and `--hrms-status-error` alert banner on `/login` |
| `AC-HS-03` | `AuthControllerTest.AC_HS_03_shouldReturn400WhenUsernameOrPasswordIsBlank`, `login.page.spec.ts` (`AC-HS-03`) | **PASS** | Blocks blank/whitespace submit with translated field errors + backend `400 VALIDATION_ERROR` |
| `AC-HS-04` | `AuthControllerTest.AC_HS_04_shouldSeedEmployeeAndHrAccountsWithEightHourJwtLifetime` | **PASS** | Verifies Flyway-seeded `sok.dara` (`EMPLOYEE`) & `chan.bopha` (`HR`) with `Password123!` and `28800`s JWT lifetime |
| `AC-HS-05` | `auth.guard.spec.ts` (`AC-HS-05`), `app.spec.ts` (`AC-HS-13 & AC-HS-05/06`) | **PASS** | Unauthenticated access to `/`, `/self-service`, `/training` redirects to `/login` |
| `AC-HS-06` | `auth.guard.spec.ts` (`AC-HS-06`), `app.spec.ts` (`AC-HS-13 & AC-HS-05/06`) | **PASS** | Authenticated access to `/login` redirects to `/` |
| `AC-HS-07` | `auth.service.spec.ts` (`AC-HS-07`) | **PASS** | Synchronous startup session rehydration via `provideAppInitializer` → `AuthService.restoreSession()` |
| `AC-HS-08` | `auth.service.spec.ts` (`AC-HS-08`), `auth.effects.spec.ts` (`AC-HS-08`), `app.spec.ts` (`AC-HS-08`) | **PASS** | Clears NgRx state & `localStorage` and navigates to `/login` |
| `AC-HS-09` | `app.spec.ts` (`AC-HS-09`) | **PASS** | Renders Figma left white icon rail, `#006837` rounded top header bar, initials avatar, `fullName`, and role |
| `AC-HS-10` | `app.spec.ts` (`AC-HS-10`) | **PASS** | `ENG` / `KH` segmented language pill switches `TranslateService` and marks active pill |
| `AC-HS-11` | `HomeDashboardControllerTest.AC_HS_11_shouldReturnHomeDashboardWidgetsWhenAuthenticated` & `AC_HS_11_shouldReturn401WhenBearerTokenIsMissing`, `home.page.spec.ts` (`AC-HS-11`) | **PASS** | `GET /v1/dashboard/home` + 3-column Figma Home Dashboard (News, Holidays, Leave/Mission, Leader Message, Calendar, Links) |
| `AC-HS-12` | `home.page.spec.ts` (`AC-HS-12`) | **PASS** | Pagination for Upcoming Public Holidays & Leave and Mission cards + Calendar month/year switching |
| `AC-HS-13` | `home.page.spec.ts` (`AC-HS-13`), `app.spec.ts` (`AC-HS-13 & AC-HS-05/06`) | **PASS** | Left icon rail and `Training Info` tile navigate to federated `/self-service` and `/training` |
| `AC-HS-14` | `auth.service.spec.ts` (`AC-HS-14`) | **PASS** | Federated `human_resources/AuthService` exposes NgRx-backed `currentUser()`, `accessToken()`, `isAuthenticated()`, `hasRole()`, `hasPermission()` |
| `AC-HS-15` | `auth.service.spec.ts` (`AC-HS-15`), `app.spec.ts` (`AC-HS-15`) | **PASS** | Hides authenticated shell rail/header on `/login` and reports `false` / `null` from `AuthService` |

## Tasks
| Task | Files changed match task list? | Result |
|------|-------------------------------|--------|
| `T-HS-01` | Yes (`14 / 14` files in commit `4944f96`) | **PASS** |
| `T-HS-02` | Yes (`10 / 10` files in commit `28d8155`) | **PASS** |
| `T-HS-03` | Yes (`8 / 8` files in commit `f8c27a9`) | **PASS** |
| `T-HS-04` | Yes (`5 / 5` files in commit `96a8579`) | **PASS** |
| `T-HS-05` | Yes (`9 / 9` files in commit `e1f77a8`) | **PASS** |
| `T-HS-06` | Yes (`8 / 8` files in commit `56eb27b`) | **PASS** |
| `T-HS-07` | Yes (`10 / 10` files in commit `2f496d9`) | **PASS** — `ng build` passes; `ng test` passes 20/20; `app.scss` 1193 bytes and `home.page.scss` 819 bytes |

## Rule checks (AGENTS.md)
- [x] Standalone components + NgRx used (`authFeature` + `homeDashboardFeature`; zero new `NgModule`s; zero ad-hoc state in services; Angular Material components + M3 `--mat-sys-*` tokens)
- [x] i18n keys present in every language file (`en.json`: 57 keys, `km.json`: 57 keys — 100% key parity)
- [x] Only listed files changed (`64 / 64` files across `T-HS-01`..`T-HS-07`)
- [x] MF shared libs still `singleton: true` and `./AuthService` exposure preserved in `webpack.config.js`

**Overall:** **PASS** (Ready for PR review)
