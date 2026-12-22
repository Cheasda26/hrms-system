# Tasks â€” Home Screen

- **Status:** Approved
- **Design:** ./design.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **Author:** planner-agent Â· **Reviewer:** <you>

Legend: `[ ]` todo Â· `[~]` in progress Â· `[x]` verified PASS
Parallel group: tasks in the same group touching **different repos** may run in parallel (`T-HS-01` + `T-HS-02` in Group `A`; `T-HS-03` + `T-HS-04` in Group `B`).

| Done | ID | Title | Repo | Files (only these may change) | Covers ACs | Depends on | Group |
|------|----|-------|------|-------------------------------|-----------|------------|-------|
| [x] | T-HS-01 | Backend auth schema, seeded accounts, JWT & `POST /v1/auth/login` | `hrms-host-backend` | `pom.xml`, `src/main/resources/application.yaml`, `src/main/resources/db/migration/V2__auth_and_home_dashboard.sql`, `src/main/java/kh/com/ardb/hrms/host/common/UnauthorizedException.java`, `src/main/java/kh/com/ardb/hrms/host/common/GlobalExceptionHandler.java`, `src/main/java/kh/com/ardb/hrms/host/auth/UserAccount.java`, `src/main/java/kh/com/ardb/hrms/host/auth/UserAccountRepository.java`, `src/main/java/kh/com/ardb/hrms/host/auth/dto/AuthUserDto.java`, `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginRequest.java`, `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginResponse.java`, `src/main/java/kh/com/ardb/hrms/host/auth/JwtService.java`, `src/main/java/kh/com/ardb/hrms/host/auth/AuthService.java`, `src/main/java/kh/com/ardb/hrms/host/auth/AuthController.java`, `src/test/java/kh/com/ardb/hrms/host/auth/AuthControllerTest.java` | AC-HS-01, AC-HS-02, AC-HS-03, AC-HS-04 | â€” | A |
| [x] | T-HS-02 | NgRx `auth` store, API/storage services, token interceptor & federated `AuthService` | `hrms-host` | `src/app/core/auth/store/auth.models.ts`, `src/app/core/auth/store/auth.actions.ts`, `src/app/core/auth/store/auth.reducer.ts`, `src/app/core/auth/store/auth.effects.ts`, `src/app/core/auth/store/auth.effects.spec.ts`, `src/app/core/auth/auth-api.service.ts`, `src/app/core/auth/auth-storage.service.ts`, `src/app/core/auth/auth-token.interceptor.ts`, `src/app/core/auth/auth.service.ts`, `src/app/core/auth/auth.service.spec.ts` | AC-HS-01, AC-HS-02, AC-HS-07, AC-HS-08, AC-HS-14, AC-HS-15 | â€” | A |
| [x] | T-HS-03 | Backend Home Dashboard entities, service & `GET /v1/dashboard/home` | `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHoliday.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHolidayRepository.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntry.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntryRepository.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/dto/HomeDashboardDtos.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardService.java`, `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardController.java`, `src/test/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardControllerTest.java` | AC-HS-11 | T-HS-01 | B |
| [x] | T-HS-04 | Figma `HRMSRD` CSS tokens, `en`/`km` i18n keys & standalone `LoginPage` | `hrms-host` | `src/styles.scss`, `public/assets/i18n/en.json`, `public/assets/i18n/km.json`, `src/app/pages/login/login.page.ts`, `src/app/pages/login/login.page.spec.ts` | AC-HS-01, AC-HS-02, AC-HS-03 | T-HS-02 | B |
| [x] | T-HS-05 | NgRx `homeDashboard` slice, API service & 3-column Figma `HomePage` | `hrms-host` | `src/app/pages/home/home-dashboard-api.service.ts`, `src/app/pages/home/store/home-dashboard.models.ts`, `src/app/pages/home/store/home-dashboard.actions.ts`, `src/app/pages/home/store/home-dashboard.reducer.ts`, `src/app/pages/home/store/home-dashboard.effects.ts`, `src/app/pages/home/home.page.ts`, `src/app/pages/home/home.page.html`, `src/app/pages/home/home.page.scss`, `src/app/pages/home/home.page.spec.ts` | AC-HS-11, AC-HS-12, AC-HS-13 | T-HS-04 | C |
| [x] | T-HS-06 | Route guards, Figma shell layout (`App`), routes & `appConfig` wiring | `hrms-host` | `src/app/core/auth/auth.guard.ts`, `src/app/core/auth/auth.guard.spec.ts`, `src/app/app.ts`, `src/app/app.html`, `src/app/app.scss`, `src/app/app.spec.ts`, `src/app/app.routes.ts`, `src/app/app.config.ts` | AC-HS-05, AC-HS-06, AC-HS-07, AC-HS-08, AC-HS-09, AC-HS-10, AC-HS-13, AC-HS-15 | T-HS-05 | D |
| [x] | T-HS-07 | Refactor host M3 theme, `App` shell & `HomePage` to pure Angular Material components | `hrms-host` | `src/styles.scss`, `src/app/app.config.ts`, `src/app/app.ts`, `src/app/app.html`, `src/app/app.scss`, `src/app/app.spec.ts`, `src/app/pages/home/home.page.ts`, `src/app/pages/home/home.page.html`, `src/app/pages/home/home.page.scss`, `src/app/pages/home/home.page.spec.ts` | AC-HS-09, AC-HS-10, AC-HS-11, AC-HS-12, AC-HS-13, AC-HS-15 | T-HS-06 | E |

---

## Task details

### T-HS-01 â€” Backend auth schema, seeded accounts, JWT & `POST /v1/auth/login`
- **Repo:** `app/hrms-host-backend`
- **Files:**
  - `pom.xml`
  - `src/main/resources/application.yaml`
  - `src/main/resources/db/migration/V2__auth_and_home_dashboard.sql`
  - `src/main/java/kh/com/ardb/hrms/host/common/UnauthorizedException.java`
  - `src/main/java/kh/com/ardb/hrms/host/common/GlobalExceptionHandler.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/UserAccount.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/UserAccountRepository.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/dto/AuthUserDto.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginRequest.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginResponse.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/JwtService.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/AuthService.java`
  - `src/main/java/kh/com/ardb/hrms/host/auth/AuthController.java`
  - `src/test/java/kh/com/ardb/hrms/host/auth/AuthControllerTest.java`
- **Covers:** `AC-HS-01`, `AC-HS-02`, `AC-HS-03`, `AC-HS-04`
- **Steps:**
  1. Add `spring-security-crypto` to `pom.xml` and `app.jwt.secret` / `app.jwt.expiration-seconds: 28800` to `application.yaml`.
  2. Write `V2__auth_and_home_dashboard.sql` creating & seeding `user_accounts` (`sok.dara` `EMPLOYEE`, `chan.bopha` `HR`, BCrypt hash for `Password123!`), `public_holidays`, and `dashboard_leave_missions`.
  3. Implement `UnauthorizedException` + `401` mapping in `GlobalExceptionHandler`, `UserAccount` JPA entity/repository, `JwtService` (HS256 sign + verify), `AuthService`, and `AuthController` (`POST /v1/auth/login` matching `api.openapi.yaml`).
- **Tests required:** `AuthControllerTest` with test names referencing `AC-HS-01`, `AC-HS-02`, `AC-HS-03`, and `AC-HS-04` (both `EMPLOYEE` and `HR` seeded accounts, `401` invalid password/unknown user, `400` blank fields).
- **Done when:** `.\mvnw.cmd verify` passes with all 4 ACs tested.

### T-HS-02 â€” NgRx `auth` store, API/storage services, token interceptor & federated `AuthService`
- **Repo:** `app/hrms-host`
- **Files:**
  - `src/app/core/auth/store/auth.models.ts`
  - `src/app/core/auth/store/auth.actions.ts`
  - `src/app/core/auth/store/auth.reducer.ts`
  - `src/app/core/auth/store/auth.effects.ts`
  - `src/app/core/auth/store/auth.effects.spec.ts`
  - `src/app/core/auth/auth-api.service.ts`
  - `src/app/core/auth/auth-storage.service.ts`
  - `src/app/core/auth/auth-token.interceptor.ts`
  - `src/app/core/auth/auth.service.ts`
  - `src/app/core/auth/auth.service.spec.ts`
- **Covers:** `AC-HS-01`, `AC-HS-02`, `AC-HS-07`, `AC-HS-08`, `AC-HS-14`, `AC-HS-15`
- **Steps:**
  1. Create `AuthState`, `AuthActions`, `authFeature` reducer/selectors (`selectIsAuthenticated`, `selectUserInitials`), and `AuthEffects` (`login$`, `loginSuccess$`, `logout$`).
  2. Create `AuthApiService` (`POST /v1/auth/login`), `AuthStorageService` (`localStorage` key `ardb_hrms_auth_session`), and `authTokenInterceptor`.
  3. Update federated `AuthService` to remove `DEV_DEFAULT_USER` and read strictly from NgRx store selectors (`currentUser`, `accessToken`, `isAuthenticated`, `userInitials`, `hasRole`, `hasPermission`, `restoreSession`, `logout`).
- **Tests required:** Specs in `auth.effects.spec.ts` and `auth.service.spec.ts` referencing `AC-HS-01`, `AC-HS-02`, `AC-HS-07`, `AC-HS-08`, `AC-HS-14`, and `AC-HS-15`.
- **Done when:** `npm run build` + `npm test` pass in `app/hrms-host`.

### T-HS-03 â€” Backend Home Dashboard entities, service & `GET /v1/dashboard/home`
- **Repo:** `app/hrms-host-backend`
- **Files:**
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHoliday.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHolidayRepository.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntry.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntryRepository.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/dto/HomeDashboardDtos.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardService.java`
  - `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardController.java`
  - `src/test/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardControllerTest.java`
- **Covers:** `AC-HS-11`
- **Steps:**
  1. Map `PublicHoliday` and `LeaveMissionEntry` JPA entities/repositories to the tables created in `V2__auth_and_home_dashboard.sql`.
  2. Implement `HomeDashboardService` and `HomeDashboardController` (`GET /v1/dashboard/home`), validating the `Authorization: Bearer <jwt>` header via `JwtService` (`401` when missing/invalid) and returning `HomeDashboardResponse`.
- **Tests required:** `HomeDashboardControllerTest` referencing `AC-HS-11` (authenticated `200` payload verification + `401` unauthenticated check).
- **Done when:** `.\mvnw.cmd verify` passes.

### T-HS-04 â€” Figma `HRMSRD` CSS tokens, `en`/`km` i18n keys & standalone `LoginPage`
- **Repo:** `app/hrms-host`
- **Files:**
  - `src/styles.scss`
  - `public/assets/i18n/en.json`
  - `public/assets/i18n/km.json`
  - `src/app/pages/login/login.page.ts`
  - `src/app/pages/login/login.page.spec.ts`
- **Covers:** `AC-HS-01`, `AC-HS-02`, `AC-HS-03`
- **Steps:**
  1. Add all `HRMSRD` Figma CSS custom properties (`--hrms-primary: #006837`, surfaces, text, borders, status colors, typography, spacing, radii) from `docs/ui-design-system.md` to `src/styles.scss`.
  2. Add all `en` and `km` translation keys from Section 7 of `design.md` to `en.json` and `km.json`.
  3. Build standalone `LoginPage` with reactive form validation, Material inputs, `#DC2626` error banner, and NgRx `AuthActions.login` dispatch.
- **Tests required:** `login.page.spec.ts` referencing `AC-HS-01`, `AC-HS-02`, and `AC-HS-03`.
- **Done when:** `npm run build` + `npm test` pass in `app/hrms-host`.

### T-HS-05 â€” NgRx `homeDashboard` slice, API service & 3-column Figma `HomePage`
- **Repo:** `app/hrms-host`
- **Files:**
  - `src/app/pages/home/home-dashboard-api.service.ts`
  - `src/app/pages/home/store/home-dashboard.models.ts`
  - `src/app/pages/home/store/home-dashboard.actions.ts`
  - `src/app/pages/home/store/home-dashboard.reducer.ts`
  - `src/app/pages/home/store/home-dashboard.effects.ts`
  - `src/app/pages/home/home.page.ts`
  - `src/app/pages/home/home.page.html`
  - `src/app/pages/home/home.page.scss`
  - `src/app/pages/home/home.page.spec.ts`
- **Covers:** `AC-HS-11`, `AC-HS-12`, `AC-HS-13`
- **Steps:**
  1. Implement `HomeDashboardApiService` (`GET /v1/dashboard/home`) and NgRx `homeDashboardFeature` (loading data, holiday page index, leave/mission page index, calendar year/month & week grid selector).
  2. Build the 3-column Figma `HomePage` (`News (Last Update)` 2Ã—2 tiles with `/training` link, paginated `Upcoming Public Holiday` list, paginated `Leave and Mission` list, `Leader Message` banner, interactive `Calendar`, and `Link Connection` card).
- **Tests required:** `home.page.spec.ts` referencing `AC-HS-11`, `AC-HS-12`, and `AC-HS-13`.
- **Done when:** `npm run build` + `npm test` pass in `app/hrms-host`.

### T-HS-06 â€” Route guards, Figma shell layout (`App`), routes & `appConfig` wiring
- **Repo:** `app/hrms-host`
- **Files:**
  - `src/app/core/auth/auth.guard.ts`
  - `src/app/core/auth/auth.guard.spec.ts`
  - `src/app/app.ts`
  - `src/app/app.html`
  - `src/app/app.scss`
  - `src/app/app.spec.ts`
  - `src/app/app.routes.ts`
  - `src/app/app.config.ts`
- **Covers:** `AC-HS-05`, `AC-HS-06`, `AC-HS-07`, `AC-HS-08`, `AC-HS-09`, `AC-HS-10`, `AC-HS-13`, `AC-HS-15`
- **Steps:**
  1. Update `authGuard` to redirect unauthenticated users to `['/login']` (`AC-HS-05`) and test `authGuard` + `unauthGuard` (`AC-HS-06`).
  2. Update `App` (`app.ts`, `app.html`, `app.scss`) to render the Figma shell (left white icon rail for `/`, `/self-service`, `/training` + top `#006837` rounded header bar with `ENG`/`KH` pill, notifications, initials avatar + `fullName`/role + Logout menu) when authenticated, and hide shell chrome when unauthenticated (`AC-HS-08..10`, `AC-HS-13`, `AC-HS-15`).
  3. Wire `/login` (`unauthGuard`) and `''` (`authGuard`) in `app.routes.ts`, and wire `authTokenInterceptor`, `provideState(authFeature)`, `provideState(homeDashboardFeature)`, `provideEffects(AuthEffects, HomeDashboardEffects)`, and `provideAppInitializer` (`restoreSession`) in `app.config.ts`.
- **Tests required:** `auth.guard.spec.ts` and `app.spec.ts` referencing `AC-HS-05`, `AC-HS-06`, `AC-HS-08`, `AC-HS-09`, `AC-HS-10`, `AC-HS-13`, and `AC-HS-15`.
- **Done when:** `npm run build` + `npm test` pass in `app/hrms-host`.

### T-HS-07 â€” Refactor host M3 theme, `App` shell & `HomePage` to pure Angular Material components
- **Repo:** `app/hrms-host`
- **Files:**
  - `src/styles.scss`
  - `src/app/app.config.ts`
  - `src/app/app.ts`
  - `src/app/app.html`
  - `src/app/app.scss`
  - `src/app/app.spec.ts`
  - `src/app/pages/home/home.page.ts`
  - `src/app/pages/home/home.page.html`
  - `src/app/pages/home/home.page.scss`
  - `src/app/pages/home/home.page.spec.ts`
- **Covers:** `AC-HS-09`, `AC-HS-10`, `AC-HS-11`, `AC-HS-12`, `AC-HS-13`, `AC-HS-15`
- **Steps:**
  1. Map `HRMSRD` tokens onto `--mat-sys-*` Material 3 theme variables in `src/styles.scss` and add `provideNativeDateAdapter()` in `app.config.ts`.
  2. Refactor `App` (`app.ts`, `app.html`, `app.scss`) to use `MatSidenavContainer` + `MatSidenav` + `MatNavList`, `MatToolbar`, `MatButtonToggleGroup` (`ENG` / `KH`), `MatChipsModule`, `MatButton` / `MatIconButton`, and `MatMenu`, shrinking `app.scss` to layout-only spacing (`< 1.5 kB`).
  3. Refactor `HomePage` (`home.page.ts`, `home.page.html`, `home.page.scss`) to replace raw `<section>` cards, raw `<button>` pagers, and raw `<select>` / `<div>` calendar grid with `MatCard`, `MatList` / `MatNavList`, `MatDivider`, `MatPaginator` (for Upcoming Public Holidays and Leave & Mission), `MatCalendar` (`@angular/material/datepicker`), and `a[mat-stroked-button]` news tiles, shrinking `home.page.scss` to layout-only grid spacing (`< 1.5 kB`).
- **Tests required:** Update `app.spec.ts` and `home.page.spec.ts` referencing `AC-HS-09`, `AC-HS-10`, `AC-HS-11`, `AC-HS-12`, `AC-HS-13`, and `AC-HS-15` against the Material components.
- **Done when:** `npm run build` + `npm test` pass in `app/hrms-host` with zero component style budget warnings.
