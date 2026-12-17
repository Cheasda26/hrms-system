# Design — Home Screen

- **Status:** Approved
- **Requirements:** ./requirements.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **UI references:** ./ui/home-dashboard.jpg · ../../../docs/ui-design-system.md
- **Author:** architect-agent · **Approver:** <you>

## 1. Overview
`hrms-host` (`:4200`) is the ARDB HRMS micro-frontend shell connecting authenticated staff (`EMPLOYEE` and `HR`) to `employee-self-service-app` (`/self-service`) and `training-app` (`/training`), styled with the `HRMSRD` Figma design tokens (`docs/ui-design-system.md`).

This design covers:
1. **`HRMSRD` Design Tokens (`src/styles.scss`):** Defines all 23 Figma color variables (`--hrms-primary: #006837`, `--hrms-bg-page: #F5F7FA`, `--hrms-surface-card: #FFFFFF`, etc.), typography scale (`12px`–`32px`), spacing/padding (`4px`–`48px`), and corner radii (`4px`–`999px`).
2. **Backend Authentication & Home Dashboard Feed (`hrms-host-backend`):**
   - `POST /v1/auth/login` verifying BCrypt passwords against Flyway-seeded `user_accounts` (`sok.dara` `EMPLOYEE`, `chan.bopha` `HR`) and issuing HS256 JWTs (`28800`s).
   - `GET /v1/dashboard/home` verifying the `Authorization: Bearer <token>` JWT header and returning News tiles, Flyway-seeded Upcoming Public Holidays (`public_holidays`), Flyway-seeded Leave & Mission feed (`dashboard_leave_missions`), Leader Message, and Quick Links.
3. **Figma Shell & 3-Column Home Dashboard (`hrms-host`):**
   - Standalone `LoginPage` (`/login`) + `unauthGuard`, and `authGuard` on `/`, `/self-service`, `/training`.
   - `App` shell rendering the left white icon rail (`Home` `/`, `Employee Self-Service` `/self-service`, `Training` `/training`) and top `#006837` rounded header bar (`ENG`/`KH` segmented pill, bell & mail icons, user initials avatar + `fullName`/role + Logout menu) when authenticated, and hiding shell chrome on `/login`.
   - `HomePage` (`/`) rendering the 3-column Figma grid (`News (Last Update)` 2×2 tiles + paginated `Upcoming Public Holiday` | paginated `Leave and Mission` | `Leader Message` + interactive monthly `Calendar` + `Link Connection`), driven by NgRx `homeDashboardFeature`.
   - Federated `./AuthService` (`human_resources/AuthService`) backed strictly by NgRx `authFeature` selectors, plus `authTokenInterceptor` attaching `Authorization: Bearer <token>` to API requests.

### AC traceability summary
| AC | Covered by |
|----|------------|
| `AC-HS-01` | `LoginPage` → `AuthActions.login` → `AuthEffects.login$` → `AuthApiService.login()` → `POST /v1/auth/login` → `AuthActions.loginSuccess` → `AuthStorageService.save()` + navigate `/` |
| `AC-HS-02` | `InvalidCredentialsException` (`401`) → `GlobalExceptionHandler` → `AuthActions.loginFailure` → `--hrms-status-error` alert on `LoginPage` |
| `AC-HS-03` | `LoginPage` reactive form required/non-blank validators + `@Valid LoginRequest` (`@NotBlank`) |
| `AC-HS-04` | `V2__auth_and_home_dashboard.sql` seeding `sok.dara` (`EMPLOYEE`) & `chan.bopha` (`HR`) (`Password123!`, `28800`s JWT) |
| `AC-HS-05` | `authGuard` on `''`, `'self-service'`, `'training'` redirecting unauthenticated users to `['/login']` |
| `AC-HS-06` | `unauthGuard` on `'login'` redirecting authenticated users to `['/']` |
| `AC-HS-07` | `provideAppInitializer` → `AuthService.restoreSession()` → `AuthStorageService.load()` → `AuthActions.sessionRestored` |
| `AC-HS-08` | Header user menu Logout (`App`) → `AuthService.logout()` → `AuthActions.logout` → `AuthEffects.logout$` clears storage & navigates `['/login']` |
| `AC-HS-09` | `App` (`app.html`, `app.scss`, `app.ts`) left white icon rail + top `#006837` rounded pill header with initials avatar, `fullName`, role badge, and Logout menu |
| `AC-HS-10` | `App` `ENG` / `KH` segmented language pill calling `useLanguage('en' \| 'km')` and highlighting active language |
| `AC-HS-11` | `HomePage` dispatches `HomeDashboardActions.load()` → `HomeDashboardEffects.load$` → `GET /v1/dashboard/home` (`HomeDashboardController`) → renders all 6 Figma dashboard cards |
| `AC-HS-12` | `HomeDashboardActions.setHolidaysPage`, `setLeaveMissionsPage`, `setCalendarMonth` updating `homeDashboardFeature` slice & selectors |
| `AC-HS-13` | Left icon rail links + `Training Info` tile navigating to `/self-service` (`SelfServiceModule`) and `/training` (`TrainingModule`) |
| `AC-HS-14` | Federated `AuthService` (`./AuthService`) exposing NgRx-selected `currentUser()`, `accessToken()`, `isAuthenticated()`, `hasRole()`, `hasPermission()` |
| `AC-HS-15` | `App` hiding icon rail and authenticated header controls when `!auth.isAuthenticated()`; initial NgRx state returning `null` / `false` |

## 2. Routes & components (Angular 20 standalone)
| Route (in `hrms-host`) | Component / Remote | Guard / permission | Lazy? | Maps to AC |
|------------------------|--------------------|--------------------|-------|------------|
| `/login` | `LoginPage` (`src/app/pages/login/login.page.ts`) | `unauthGuard` | No | `AC-HS-01..03`, `AC-HS-06`, `AC-HS-15` |
| `/` | `HomePage` (`src/app/pages/home/home.page.ts`) | `authGuard` | No | `AC-HS-05`, `AC-HS-11..13` |
| `/self-service` | `employee-self-service-app` → `./SelfServiceModule` | `authGuard` | Yes (`loadRemoteModule`) | `AC-HS-05`, `AC-HS-13` |
| `/training` | `training-app` → `./TrainingModule` | `authGuard` | Yes (`loadRemoteModule`) | `AC-HS-05`, `AC-HS-13` |
| `**` | `NotFoundPage` | — | No | — |

### Visual & component breakdown
- **`App` (`src/app/app.ts`, `app.html`, `app.scss`):**
  - Authenticated layout (`@if (auth.isAuthenticated())`):
    - **Left icon rail** (`width: 72px`, `#FFFFFF`, border-right `1px solid var(--hrms-border)`): ARDB logo badge at top + icon links for Home (`/`), Employee Self-Service / Profile (`/self-service`), and Training (`/training`). Active link applies `border-left: 3px solid var(--hrms-primary)` and `background: var(--hrms-primary-bg-10)`.
    - **Top rounded header bar** (`background: var(--hrms-primary)`, `border-radius: var(--hrms-radius-xl)`, `color: var(--hrms-text-on-primary)`): current route section title on left; `ENG` / `KH` segmented white pill toggle, notification bell icon button, mail icon button, and user chip (white circle initials avatar e.g. `SD` + `fullName` + role badge) opening a `mat-menu` with **Logout** (`AC-HS-08`, `AC-HS-09`, `AC-HS-10`).
  - Unauthenticated layout (`@else`, `AC-HS-15`): clean centered `#F5F7FA` viewport with small `ENG` / `KH` pill in the top-right corner and `<router-outlet />` for `LoginPage`.
- **`LoginPage` (`src/app/pages/login/login.page.ts`):**
  - Centered white card (`--hrms-radius-lg`, max-width `420px`), ARDB green header accent, reactive form (`username`, `password`), Material form fields, error banner (`--hrms-status-error` / `--hrms-status-error-bg`), and `#006837` primary submit button.
- **`HomePage` (`src/app/pages/home/home.page.ts`, `home.page.html`, `home.page.scss`):**
  - Dispatches `HomeDashboardActions.load()` on init.
  - 3-column CSS Grid (`grid-template-columns: minmax(280px, 1fr) minmax(320px, 1.15fr) minmax(280px, 1fr)`, gap `var(--hrms-space-lg)` `24px`, responsive collapse at `1100px` and `768px`):
    1. **Left column:**
       - `News (Last Update)` card: 2×2 tile grid (`Legal Document`, `Training Info` linking to `/training`, `Notification`, `Vacancies`).
       - `Upcoming Public Holiday` card: paginated slice (`pageSize = 7`) with alternating soft-green (`var(--hrms-primary-bg-10)`) and white bordered rows, plus bottom pagination bar (`←`, page number, green `→`).
    2. **Center column:**
       - `Leave and Mission` card: paginated slice (`pageSize = 5`) displaying circular initials avatar, `employeeName`, `Type`, `Date` (`startDateLabel → endDateLabel`), `No of Day`, and `Delegation`, plus bottom pagination bar (`←`, page number, green `→`).
    3. **Right column:**
       - `Leader Message` card: green gradient ARDB leadership quote banner (`bankName`, `quote`, `leaderName`).
       - `Calendar` card: header showing formatted active date, month `<select>` / `mat-select` and year selector + `<` / `>` month steppers, and 7-column (`Su`..`Sa`) day grid highlighting today/active day in `#006837` (`--hrms-radius-s`).
       - `Link Connection` card: rows for `Visit Website`, `TV`, and `Application`.

## 3. NgRx
Two feature slices in `hrms-host` (zero ad-hoc state in services):

### Slice 1 — `auth` (`src/app/core/auth/store/`)
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `auth` (`authFeature` via `createFeature`) | Registered in `app.config.ts` via `provideState(authFeature)` |
| State shape | `AuthState` | `{ user: AuthUser \| null; accessToken: string \| null; expiresAt: number \| null; loading: boolean; errorKey: string \| null }` |
| Actions | `AuthActions` | `login`, `loginSuccess`, `loginFailure`, `sessionRestored`, `logout` |
| Effects | `AuthEffects` | `login$` (`AuthApiService.login`), `loginSuccess$` (`AuthStorageService.save` + navigate `['/']`), `logout$` (`AuthStorageService.clear` + navigate `['/login']`) |
| Selectors | `authFeature` + `selectIsAuthenticated`, `selectUserInitials` | `selectUser`, `selectAccessToken`, `selectLoading`, `selectErrorKey`, `selectIsAuthenticated`, `selectUserInitials` |

### Slice 2 — `homeDashboard` (`src/app/pages/home/store/`)
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `homeDashboard` (`homeDashboardFeature` via `createFeature`) | Registered in `app.config.ts` via `provideState(homeDashboardFeature)` |
| State shape | `HomeDashboardState` | `{ data: HomeDashboardResponse \| null; loading: boolean; errorKey: string \| null; holidaysPage: number; leaveMissionsPage: number; calendarYear: number; calendarMonth: number }` (`calendarMonth` `0..11`) |
| Actions | `HomeDashboardActions` | `load()`, `loadSuccess({ data })`, `loadFailure({ errorKey })`, `setHolidaysPage({ page })`, `setLeaveMissionsPage({ page })`, `setCalendarMonth({ year, month })` |
| Effects | `HomeDashboardEffects` | `load$`: calls `HomeDashboardApiService.getHomeDashboard()` → `loadSuccess` / `loadFailure` |
| Selectors | `homeDashboardFeature` + paged/calendar selectors | `selectPagedHolidays`, `selectHolidaysTotalPages`, `selectPagedLeaveMissions`, `selectLeaveMissionsTotalPages`, `selectCalendarWeeks` |

## 4. Services & Interceptors
| Service / Interceptor | Method | HTTP | Endpoint | Maps to AC |
|-----------------------|--------|------|----------|------------|
| `AuthApiService` (`src/app/core/auth/auth-api.service.ts`) | `login(req: LoginRequest): Observable<LoginResponse>` | `POST` | `${environment.apiBaseUrl}/v1/auth/login` | `AC-HS-01..03` |
| `AuthStorageService` (`src/app/core/auth/auth-storage.service.ts`) | `save()`, `load()`, `clear()` | — (`localStorage` `ardb_hrms_auth_session`) | — | `AC-HS-07`, `AC-HS-08` |
| `AuthService` (`src/app/core/auth/auth.service.ts`) | `currentUser()`, `accessToken()`, `isAuthenticated()`, `userInitials()`, `hasRole()`, `hasPermission()`, `restoreSession()`, `logout()` | — (NgRx store facade exposed via MF) | — | `AC-HS-07..09`, `AC-HS-14`, `AC-HS-15` |
| `authTokenInterceptor` (`src/app/core/auth/auth-token.interceptor.ts`) | Attaches `Authorization: Bearer <token>` when `auth.accessToken()` is present | — | All API requests | `AC-HS-11` |
| `HomeDashboardApiService` (`src/app/pages/home/home-dashboard-api.service.ts`) | `getHomeDashboard(): Observable<HomeDashboardResponse>` | `GET` | `${environment.apiBaseUrl}/v1/dashboard/home` | `AC-HS-11` |

## 5. Permissions
| Role / Permission key | Where checked | Granted to |
|-----------------------|---------------|------------|
| `auth.isAuthenticated()` | `authGuard` (`/`, `/self-service`, `/training`), `unauthGuard` (`/login`), `App` shell chrome, `JwtService` token check on `GET /v1/dashboard/home` | `EMPLOYEE`, `HR` |
| `EMPLOYEE` / `HR` role | Top header role label; exposed via `AuthService.hasRole('EMPLOYEE' \| 'HR')` | Respective role |
| `ESS_VIEW`, `TRAINING_VIEW` | Exposed via `AuthService.hasPermission(...)` | `EMPLOYEE`, `HR` |
| `ESS_APPROVE`, `TRAINING_APPROVE` | Exposed via `AuthService.hasPermission(...)` | `HR` |

## 6. Module Federation (`webpack.config.js`)
- **Exposes changes:** None (`./AuthService` under `human_resources` remains unchanged).
- **Shared (`singleton: true`):** Unchanged.
- **Host changes:** `app.routes.ts` adds `/login` (`unauthGuard`) and protects `''` with `authGuard`; `auth.guard.ts` redirects unauthenticated users to `['/login']`; `app.config.ts` registers `withInterceptors([authTokenInterceptor])`, `provideState(authFeature)`, `provideState(homeDashboardFeature)`, `provideEffects(AuthEffects, HomeDashboardEffects)`, and `provideAppInitializer`.

## 7. i18n keys
Added to both `app/hrms-host/public/assets/i18n/en.json` and `app/hrms-host/public/assets/i18n/km.json`:

| Key | `en` | `km` |
|-----|------|------|
| `APP.LOGOUT` | `Logout` | `ចាកចេញ` |
| `APP.NOTIFICATIONS` | `Notifications` | `ការជូនដំណឹង` |
| `APP.MESSAGES` | `Messages` | `សារ` |
| `LANG.SHORT_EN` | `ENG` | `ENG` |
| `LANG.SHORT_KM` | `KH` | `KH` |
| `ROLE.EMPLOYEE` | `Employee` | `បុគ្គលិក` |
| `ROLE.HR` | `HR` | `ធនធានមនុស្ស` |
| `LOGIN.TITLE` | `Sign in to ARDB HRMS` | `ចូលប្រើប្រាស់ប្រព័ន្ធ ARDB HRMS` |
| `LOGIN.SUBTITLE` | `Use your Employee or HR account credentials.` | `សូមបញ្ចូលគណនីបុគ្គលិក ឬធនធានមនុស្សរបស់អ្នក។` |
| `LOGIN.USERNAME` | `Username` | `ឈ្មោះអ្នកប្រើប្រាស់` |
| `LOGIN.PASSWORD` | `Password` | `ពាក្យសម្ងាត់` |
| `LOGIN.SUBMIT` | `Sign in` | `ចូលប្រើ` |
| `LOGIN.USERNAME_REQUIRED` | `Username is required.` | `តម្រូវឱ្យបញ្ចូលឈ្មោះអ្នកប្រើប្រាស់។` |
| `LOGIN.PASSWORD_REQUIRED` | `Password is required.` | `តម្រូវឱ្យបញ្ចូលពាក្យសម្ងាត់។` |
| `LOGIN.ERROR_INVALID_CREDENTIALS` | `Invalid username or password.` | `ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។` |
| `LOGIN.ERROR_GENERIC` | `Unable to sign in right now. Please try again.` | `មិនអាចចូលប្រើបានទេនៅពេលនេះ។ សូមព្យាយាមម្តងទៀត។` |
| `HOME.PAGE_TITLE` | `Home` | `ទំព័រដើម` |
| `HOME.VIEW_ALL` | `View all` | `មើលទាំងអស់` |
| `HOME.SEE_ALL` | `See all` | `មើលទាំងអស់` |
| `HOME.NEWS.TITLE` | `News (Last Update)` | `ព័ត៌មាន (បច្ចុប្បន្នភាពចុងក្រោយ)` |
| `HOME.NEWS.LEGAL_DOCUMENT` | `Legal Document` | `ឯកសារច្បាប់` |
| `HOME.NEWS.TRAINING_INFO` | `Training Info` | `ព័ត៌មានវគ្គបណ្តុះបណ្តាល` |
| `HOME.NEWS.NOTIFICATION` | `Notification` | `សេចក្តីជូនដំណឹង` |
| `HOME.NEWS.VACANCIES` | `Vacancies` | `ឱកាសការងារ` |
| `HOME.HOLIDAYS.TITLE` | `Upcoming Public Holiday` | `ថ្ងៃឈប់សម្រាកបុណ្យជាតិខាងមុខ` |
| `HOME.LEAVE_MISSION.TITLE` | `Leave and Mission` | `ច្បាប់ឈប់សម្រាក និងបេសកកម្ម` |
| `HOME.LEAVE_MISSION.TYPE` | `Type:` | `ប្រភេទ៖` |
| `HOME.LEAVE_MISSION.DATE` | `Date:` | `កាលបរិច្ឆេទ៖` |
| `HOME.LEAVE_MISSION.NO_OF_DAY` | `No of Day:` | `ចំនួនថ្ងៃ៖` |
| `HOME.LEAVE_MISSION.DAYS_UNIT` | `Day(s)` | `ថ្ងៃ` |
| `HOME.LEAVE_MISSION.DELEGATION` | `Delegation:` | `អ្នកទទួលបន្ទុកជំនួស៖` |
| `HOME.LEADER.TITLE` | `Leader Message` | `សារថ្នាក់ដឹកនាំ` |
| `HOME.CALENDAR.TITLE` | `Calendar` | `ប្រតិទិន` |
| `HOME.LINKS.TITLE` | `Link Connection:` | `តំណភ្ជាប់៖` |
| `HOME.LINKS.VISIT_WEBSITE_LABEL` | `Visit Website:` | `គេហទំព័រ៖` |
| `HOME.LINKS.VISIT_WEBSITE_TEXT` | `Visit Website.` | `ចូលទៅកាន់គេហទំព័រ` |
| `HOME.LINKS.TV_LABEL` | `TV:` | `ទូរទស្សន៍៖` |
| `HOME.LINKS.TV_TEXT` | `TV.` | `ទូរទស្សន៍ ARDB` |
| `HOME.LINKS.APPLICATION_LABEL` | `Application:` | `កម្មវិធី៖` |
| `HOME.LINKS.APPLICATION_TEXT` | `Application.` | `កម្មវិធីធនាគារ` |
| `HOME.ERROR_LOAD` | `Unable to load dashboard data.` | `មិនអាចទាញយកទិន្នន័យផ្ទាំងដើមបានទេ។` |

## 8. Backend (Spring Boot — `hrms-host-backend`)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|
| `POST /v1/auth/login` | `kh.com.ardb.hrms.host.auth.AuthController` | `AuthService` + `JwtService` + `BCryptPasswordEncoder` | `UserAccount` → `user_accounts` |
| `GET /v1/dashboard/home` | `kh.com.ardb.hrms.host.dashboard.HomeDashboardController` | `HomeDashboardService` + `JwtService.requireValidToken(authHeader)` | `PublicHoliday` → `public_holidays`, `LeaveMissionEntry` → `dashboard_leave_missions` |

### Backend details
- **Dependency (`pom.xml`):** Add `org.springframework.security:spring-security-crypto` for `BCryptPasswordEncoder`.
- **Configuration (`application.yaml`):** `app.jwt.secret` and `app.jwt.expiration-seconds: 28800`.
- **Flyway migration (`V2__auth_and_home_dashboard.sql`):**
  - Creates & seeds `user_accounts` (`sok.dara` `EMPLOYEE`, `chan.bopha` `HR`, password `Password123!`).
  - Creates & seeds `public_holidays` (8 Cambodian holidays matching `./ui/home-dashboard.jpg` so page 1 shows 7 items and page 2 exercises pagination!).
  - Creates & seeds `dashboard_leave_missions` (6 staff leave/mission rows matching `./ui/home-dashboard.jpg`: Ms. Sok Sreymom, Mr. Dara Vann, Ms. Sreyneang Kim, Mr. Vicheka Lim, Mr. Rithy Sam, plus 1 row on page 2 to exercise pagination!).
- **Error handling (`GlobalExceptionHandler`):** `InvalidCredentialsException` / `UnauthorizedException` → HTTP `401` with `ApiError(code, message)`.

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|
| `hrms-host-backend` | `pom.xml` | Change (add `spring-security-crypto`) |
| `hrms-host-backend` | `src/main/resources/application.yaml` | Change (add `app.jwt.*`) |
| `hrms-host-backend` | `src/main/resources/db/migration/V2__auth_and_home_dashboard.sql` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/common/UnauthorizedException.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/common/GlobalExceptionHandler.java` | Change (handle `UnauthorizedException` → `401`) |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/UserAccount.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/UserAccountRepository.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/dto/AuthUserDto.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginRequest.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/dto/LoginResponse.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/JwtService.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/AuthService.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/auth/AuthController.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHoliday.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/PublicHolidayRepository.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntry.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/LeaveMissionEntryRepository.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/dto/HomeDashboardDtos.java` | Create (`NewsTileDto`, `PublicHolidayDto`, `LeaveMissionItemDto`, `LeaderMessageDto`, `QuickLinkDto`, `HomeDashboardResponse`) |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardService.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardController.java` | Create |
| `hrms-host-backend` | `src/test/java/kh/com/ardb/hrms/host/auth/AuthControllerTest.java` | Create (`AC-HS-01..04`) |
| `hrms-host-backend` | `src/test/java/kh/com/ardb/hrms/host/dashboard/HomeDashboardControllerTest.java` | Create (`AC-HS-11`) |
| `hrms-host` | `src/styles.scss` | Change (add `HRMSRD` Figma CSS custom properties from `docs/ui-design-system.md`) |
| `hrms-host` | `src/app/core/auth/store/auth.models.ts` | Create |
| `hrms-host` | `src/app/core/auth/store/auth.actions.ts` | Create |
| `hrms-host` | `src/app/core/auth/store/auth.reducer.ts` | Create |
| `hrms-host` | `src/app/core/auth/store/auth.effects.ts` | Create |
| `hrms-host` | `src/app/core/auth/store/auth.effects.spec.ts` | Create (`AC-HS-01`, `AC-HS-02`, `AC-HS-08`) |
| `hrms-host` | `src/app/core/auth/auth-api.service.ts` | Create |
| `hrms-host` | `src/app/core/auth/auth-storage.service.ts` | Create |
| `hrms-host` | `src/app/core/auth/auth-token.interceptor.ts` | Create |
| `hrms-host` | `src/app/core/auth/auth.service.ts` | Change (NgRx store facade + `accessToken()`, `userInitials()`, `restoreSession()`, `logout()`) |
| `hrms-host` | `src/app/core/auth/auth.service.spec.ts` | Change (`AC-HS-07`, `AC-HS-14`, `AC-HS-15`) |
| `hrms-host` | `src/app/core/auth/auth.guard.ts` | Change (redirect unauthenticated users to `['/login']`) |
| `hrms-host` | `src/app/core/auth/auth.guard.spec.ts` | Create (`AC-HS-05`, `AC-HS-06`) |
| `hrms-host` | `src/app/pages/login/login.page.ts` | Create |
| `hrms-host` | `src/app/pages/login/login.page.spec.ts` | Create (`AC-HS-01..03`) |
| `hrms-host` | `src/app/pages/home/store/home-dashboard.models.ts` | Create |
| `hrms-host` | `src/app/pages/home/store/home-dashboard.actions.ts` | Create |
| `hrms-host` | `src/app/pages/home/store/home-dashboard.reducer.ts` | Create |
| `hrms-host` | `src/app/pages/home/store/home-dashboard.effects.ts` | Create |
| `hrms-host` | `src/app/pages/home/home-dashboard-api.service.ts` | Create |
| `hrms-host` | `src/app/pages/home/home.page.ts` | Change (3-column Figma Home Dashboard) |
| `hrms-host` | `src/app/pages/home/home.page.html` | Create |
| `hrms-host` | `src/app/pages/home/home.page.scss` | Create |
| `hrms-host` | `src/app/pages/home/home.page.spec.ts` | Create (`AC-HS-11`, `AC-HS-12`, `AC-HS-13`) |
| `hrms-host` | `src/app/app.ts` | Change (Figma shell controller, active language, logout) |
| `hrms-host` | `src/app/app.html` | Change (left white icon rail + top `#006837` header pill + `ENG`/`KH` toggle + user menu) |
| `hrms-host` | `src/app/app.scss` | Change (Figma shell styles using `--hrms-*` tokens) |
| `hrms-host` | `src/app/app.spec.ts` | Change (`AC-HS-08..10`, `AC-HS-13`, `AC-HS-15`) |
| `hrms-host` | `src/app/app.routes.ts` | Change (`/login` + `unauthGuard`; `''` + `authGuard`) |
| `hrms-host` | `src/app/app.config.ts` | Change (`provideHttpClient(withInterceptors([authTokenInterceptor]))`, `provideState(authFeature)`, `provideState(homeDashboardFeature)`, `provideEffects(...)`, `provideAppInitializer`) |
| `hrms-host` | `public/assets/i18n/en.json` | Change (add keys in Section 7) |
| `hrms-host` | `public/assets/i18n/km.json` | Change (add keys in Section 7) |

## 10. Risks & open questions
- None blocking.
