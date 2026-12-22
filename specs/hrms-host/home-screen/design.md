# Design â€” Home Screen

- **Status:** Approved
- **Requirements:** ./requirements.md (`Status: Approved`)
- **API contract:** ./api.openapi.yaml (`Status: Approved`)
- **UI references:** ./ui/home-dashboard.jpg Â· ../../../docs/ui-design-system.md
- **Author:** architect-agent Â· **Approver:** <you>

## 1. Overview
`hrms-host` (`:4200`) is the ARDB HRMS micro-frontend shell connecting authenticated staff (`EMPLOYEE` and `HR`) to `employee-self-service-app` (`/self-service`) and `training-app` (`/training`), styled with the `HRMSRD` Figma design tokens (`docs/ui-design-system.md`).

This design covers:
1. **`HRMSRD` Design Tokens & Material 3 (`--mat-sys-*`) Theme (`src/styles.scss`):** Defines all 23 Figma color variables (`--hrms-primary: #006837`, `--hrms-bg-page: #F5F7FA`, `--hrms-surface-card: #FFFFFF`, etc.), typography scale (`12px`â€“`32px`), spacing/padding (`4px`â€“`48px`), and corner radii (`4px`â€“`999px`), and maps them directly onto Angular Material M3 system tokens (`--mat-sys-primary`, `--mat-sys-primary-container`, `--mat-sys-background`, `--mat-sys-surface`, `--mat-sys-outline-variant`, `--mat-sys-error`, `--mat-sys-corner-*`) so Material components render the `HRMSRD` theme natively without heavy custom SCSS.
2. **Backend Authentication & Home Dashboard Feed (`hrms-host-backend`):**
   - `POST /v1/auth/login` verifying BCrypt passwords against Flyway-seeded `user_accounts` (`sok.dara` `EMPLOYEE`, `chan.bopha` `HR`) and issuing HS256 JWTs (`28800`s).
   - `GET /v1/dashboard/home` verifying the `Authorization: Bearer <token>` JWT header and returning News tiles, Flyway-seeded Upcoming Public Holidays (`public_holidays`), Flyway-seeded Leave & Mission feed (`dashboard_leave_missions`), Leader Message, and Quick Links.
3. **Figma Shell & 3-Column Home Dashboard (`hrms-host`):**
   - Standalone `LoginPage` (`/login`) + `unauthGuard`, and `authGuard` on `/`, `/self-service`, `/training`.
   - `App` shell rendering the left white icon rail (`Home` `/`, `Employee Self-Service` `/self-service`, `Training` `/training`) and top `#006837` rounded header bar (`ENG`/`KH` segmented pill, bell & mail icons, user initials avatar + `fullName`/role + Logout menu) when authenticated, and hiding shell chrome on `/login`.
   - `HomePage` (`/`) rendering the 3-column Figma grid (`News (Last Update)` 2Ã—2 tiles + paginated `Upcoming Public Holiday` | paginated `Leave and Mission` | `Leader Message` + interactive monthly `Calendar` + `Link Connection`), driven by NgRx `homeDashboardFeature`.
   - Federated `./AuthService` (`human_resources/AuthService`) backed strictly by NgRx `authFeature` selectors, plus `authTokenInterceptor` attaching `Authorization: Bearer <token>` to API requests.

### AC traceability summary
| AC | Covered by |
|----|------------|
| `AC-HS-01` | `LoginPage` â†’ `AuthActions.login` â†’ `AuthEffects.login$` â†’ `AuthApiService.login()` â†’ `POST /v1/auth/login` â†’ `AuthActions.loginSuccess` â†’ `AuthStorageService.save()` + navigate `/` |
| `AC-HS-02` | `InvalidCredentialsException` (`401`) â†’ `GlobalExceptionHandler` â†’ `AuthActions.loginFailure` â†’ `--hrms-status-error` alert on `LoginPage` |
| `AC-HS-03` | `LoginPage` reactive form required/non-blank validators + `@Valid LoginRequest` (`@NotBlank`) |
| `AC-HS-04` | `V2__auth_and_home_dashboard.sql` seeding `sok.dara` (`EMPLOYEE`) & `chan.bopha` (`HR`) (`Password123!`, `28800`s JWT) |
| `AC-HS-05` | `authGuard` on `''`, `'self-service'`, `'training'` redirecting unauthenticated users to `['/login']` |
| `AC-HS-06` | `unauthGuard` on `'login'` redirecting authenticated users to `['/']` |
| `AC-HS-07` | `provideAppInitializer` â†’ `AuthService.restoreSession()` â†’ `AuthStorageService.load()` â†’ `AuthActions.sessionRestored` |
| `AC-HS-08` | Header user menu Logout (`App`) â†’ `AuthService.logout()` â†’ `AuthActions.logout` â†’ `AuthEffects.logout$` clears storage & navigates `['/login']` |
| `AC-HS-09` | `App` (`app.html`, `app.scss`, `app.ts`) left white icon rail + top `#006837` rounded pill header with initials avatar, `fullName`, role badge, and Logout menu |
| `AC-HS-10` | `App` `ENG` / `KH` segmented language pill calling `useLanguage('en' \| 'km')` and highlighting active language |
| `AC-HS-11` | `HomePage` dispatches `HomeDashboardActions.load()` â†’ `HomeDashboardEffects.load$` â†’ `GET /v1/dashboard/home` (`HomeDashboardController`) â†’ renders all 6 Figma dashboard cards |
| `AC-HS-12` | `HomeDashboardActions.setHolidaysPage`, `setLeaveMissionsPage`, `setCalendarMonth` updating `homeDashboardFeature` slice & selectors |
| `AC-HS-13` | Left icon rail links + `Training Info` tile navigating to `/self-service` (`SelfServiceModule`) and `/training` (`TrainingModule`) |
| `AC-HS-14` | Federated `AuthService` (`./AuthService`) exposing NgRx-selected `currentUser()`, `accessToken()`, `isAuthenticated()`, `hasRole()`, `hasPermission()` |
| `AC-HS-15` | `App` hiding icon rail and authenticated header controls when `!auth.isAuthenticated()`; initial NgRx state returning `null` / `false` |

## 2. Routes & components (Angular 20 standalone)
| Route (in `hrms-host`) | Component / Remote | Guard / permission | Lazy? | Maps to AC |
|------------------------|--------------------|--------------------|-------|------------|
| `/login` | `LoginPage` (`src/app/pages/login/login.page.ts`) | `unauthGuard` | No | `AC-HS-01..03`, `AC-HS-06`, `AC-HS-15` |
| `/` | `HomePage` (`src/app/pages/home/home.page.ts`) | `authGuard` | No | `AC-HS-05`, `AC-HS-11..13` |
| `/self-service` | `employee-self-service-app` â†’ `./SelfServiceModule` | `authGuard` | Yes (`loadRemoteModule`) | `AC-HS-05`, `AC-HS-13` |
| `/training` | `training-app` â†’ `./TrainingModule` | `authGuard` | Yes (`loadRemoteModule`) | `AC-HS-05`, `AC-HS-13` |
| `**` | `NotFoundPage` | â€” | No | â€” |

### Visual & Angular Material component breakdown (layout-only SCSS `< 1.5 kB`)
- **`App` (`src/app/app.ts`, `app.html`, `app.scss`):**
  - Authenticated layout (`@if (auth.isAuthenticated())`):
    - **Left icon rail (`MatSidenavContainer` + `MatSidenav` + `MatNavList`):** `mat-sidenav` (`mode="side"`, `opened`, `72px` rail) with ARDB logo `a[mat-icon-button]` at top and `a[mat-list-item]` navigation items for Home (`/`), Employee Self-Service / Profile (`/self-service`), and Training (`/training`).
    - **Top rounded header bar (`MatToolbar`):** `#006837` `mat-toolbar` with current route title on left; `MatButtonToggleGroup` + `MatButtonToggle` (`hideSingleSelectionIndicator`) for `ENG` / `KH` language toggle (`AC-HS-10`); `button[mat-icon-button]` for notifications & mail; and `button[mat-button]` user trigger (`mat-chip` / avatar initials + `fullName` + role) opening `MatMenu` (`button[mat-menu-item]`) for **Logout** (`AC-HS-08`, `AC-HS-09`).
  - Unauthenticated layout (`@else`, `AC-HS-15`): centered viewport with top-right `MatButtonToggleGroup` (`ENG` / `KH`) and `<router-outlet />` for `LoginPage`.
- **`LoginPage` (`src/app/pages/login/login.page.ts`):**
  - `MatCard` (`appearance="outlined"`), reactive form (`username`, `password`), `MatFormField` (`appearance="outline"`), `MatInput`, `MatError`, `MatButton` (`mat-flat-button`), and `MatProgressSpinner`.
- **`HomePage` (`src/app/pages/home/home.page.ts`, `home.page.html`, `home.page.scss`):**
  - Dispatches `HomeDashboardActions.load()` on init.
  - Component `.scss` holds **CSS Grid layout spacing only** (3-column grid collapsing to 2/1 columns on tablet/mobile); all widgets use Angular Material components:
    1. **Left column:**
       - `News (Last Update)`: `MatCard` (`appearance="outlined"`, `MatCardHeader` + `MatCardTitle`) + `MatCardContent` 2Ã—2 grid of `a[mat-stroked-button]` action tiles (`MatIcon` + translated label, `Training Info` linking to `/training`).
       - `Upcoming Public Holiday`: `MatCard` (`appearance="outlined"`) + `MatList` (`mat-list-item` with `matListItemTitle` & `matListItemLine`) + `MatDivider` + `MatPaginator` (`hidePageSize`, `[pageSize]="7"`, `[length]`, `[pageIndex]="holidaysPage() - 1"`, `(page)` â†’ `HomeDashboardActions.setHolidaysPage`).
    2. **Center column:**
       - `Leave and Mission`: `MatCard` (`appearance="outlined"`) + `MatList` (`mat-list-item` with `matListItemAvatar` initials badge, `matListItemTitle` employee name, `matListItemLine` metadata) + `MatDivider` + `MatPaginator` (`hidePageSize`, `[pageSize]="5"`, `[length]`, `[pageIndex]="leaveMissionsPage() - 1"`, `(page)` â†’ `HomeDashboardActions.setLeaveMissionsPage`).
    3. **Right column:**
       - `Leader Message`: `MatCard` (`appearance="outlined"`) with `MatCardHeader` / `MatCardTitle`, `MatCardContent` quote, and `MatCardFooter`.
       - `Calendar`: `MatCard` (`appearance="outlined"`) wrapping Angular Material `<mat-calendar>` (`MatDatepickerModule` + `provideNativeDateAdapter()` in `app.config.ts`), dispatching `HomeDashboardActions.setCalendarMonth` on `(selectedChange)` / `(monthSelected)`.
       - `Link Connection`: `MatCard` (`appearance="outlined"`) + `MatNavList` (`a[mat-list-item]` with `matListItemIcon` & `matListItemTitle`).

## 3. NgRx
Two feature slices in `hrms-host` (zero ad-hoc state in services):

### Slice 1 â€” `auth` (`src/app/core/auth/store/`)
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `auth` (`authFeature` via `createFeature`) | Registered in `app.config.ts` via `provideState(authFeature)` |
| State shape | `AuthState` | `{ user: AuthUser \| null; accessToken: string \| null; expiresAt: number \| null; loading: boolean; errorKey: string \| null }` |
| Actions | `AuthActions` | `login`, `loginSuccess`, `loginFailure`, `sessionRestored`, `logout` |
| Effects | `AuthEffects` | `login$` (`AuthApiService.login`), `loginSuccess$` (`AuthStorageService.save` + navigate `['/']`), `logout$` (`AuthStorageService.clear` + navigate `['/login']`) |
| Selectors | `authFeature` + `selectIsAuthenticated`, `selectUserInitials` | `selectUser`, `selectAccessToken`, `selectLoading`, `selectErrorKey`, `selectIsAuthenticated`, `selectUserInitials` |

### Slice 2 â€” `homeDashboard` (`src/app/pages/home/store/`)
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | `homeDashboard` (`homeDashboardFeature` via `createFeature`) | Registered in `app.config.ts` via `provideState(homeDashboardFeature)` |
| State shape | `HomeDashboardState` | `{ data: HomeDashboardResponse \| null; loading: boolean; errorKey: string \| null; holidaysPage: number; leaveMissionsPage: number; calendarYear: number; calendarMonth: number }` (`calendarMonth` `0..11`) |
| Actions | `HomeDashboardActions` | `load()`, `loadSuccess({ data })`, `loadFailure({ errorKey })`, `setHolidaysPage({ page })`, `setLeaveMissionsPage({ page })`, `setCalendarMonth({ year, month })` |
| Effects | `HomeDashboardEffects` | `load$`: calls `HomeDashboardApiService.getHomeDashboard()` â†’ `loadSuccess` / `loadFailure` |
| Selectors | `homeDashboardFeature` + paged/calendar selectors | `selectPagedHolidays`, `selectHolidaysTotalPages`, `selectPagedLeaveMissions`, `selectLeaveMissionsTotalPages`, `selectCalendarWeeks` |

## 4. Services & Interceptors
| Service / Interceptor | Method | HTTP | Endpoint | Maps to AC |
|-----------------------|--------|------|----------|------------|
| `AuthApiService` (`src/app/core/auth/auth-api.service.ts`) | `login(req: LoginRequest): Observable<LoginResponse>` | `POST` | `${environment.apiBaseUrl}/v1/auth/login` | `AC-HS-01..03` |
| `AuthStorageService` (`src/app/core/auth/auth-storage.service.ts`) | `save()`, `load()`, `clear()` | â€” (`localStorage` `ardb_hrms_auth_session`) | â€” | `AC-HS-07`, `AC-HS-08` |
| `AuthService` (`src/app/core/auth/auth.service.ts`) | `currentUser()`, `accessToken()`, `isAuthenticated()`, `userInitials()`, `hasRole()`, `hasPermission()`, `restoreSession()`, `logout()` | â€” (NgRx store facade exposed via MF) | â€” | `AC-HS-07..09`, `AC-HS-14`, `AC-HS-15` |
| `authTokenInterceptor` (`src/app/core/auth/auth-token.interceptor.ts`) | Attaches `Authorization: Bearer <token>` when `auth.accessToken()` is present | â€” | All API requests | `AC-HS-11` |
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
| `APP.LOGOUT` | `Logout` | `áž…áž¶áž€áž…áŸáž‰` |
| `APP.NOTIFICATIONS` | `Notifications` | `áž€áž¶ážšáž‡áž¼áž“ážŠáŸ†ážŽáž¹áž„` |
| `APP.MESSAGES` | `Messages` | `ážŸáž¶ážš` |
| `LANG.SHORT_EN` | `ENG` | `ENG` |
| `LANG.SHORT_KM` | `KH` | `KH` |
| `ROLE.EMPLOYEE` | `Employee` | `áž”áž»áž‚áŸ’áž‚áž›áž·áž€` |
| `ROLE.HR` | `HR` | `áž’áž“áž’áž¶áž“áž˜áž“áž»ážŸáŸ’ážŸ` |
| `LOGIN.TITLE` | `Sign in to ARDB HRMS` | `áž…áž¼áž›áž”áŸ’ážšáž¾áž”áŸ’ážšáž¶ážŸáŸ‹áž”áŸ’ážšáž–áŸáž“áŸ’áž’ ARDB HRMS` |
| `LOGIN.SUBTITLE` | `Use your Employee or HR account credentials.` | `ážŸáž¼áž˜áž”áž‰áŸ’áž…áž¼áž›áž‚ážŽáž“áž¸áž”áž»áž‚áŸ’áž‚áž›áž·áž€ áž¬áž’áž“áž’áž¶áž“áž˜áž“áž»ážŸáŸ’ážŸážšáž”ážŸáŸ‹áž¢áŸ’áž“áž€áŸ”` |
| `LOGIN.USERNAME` | `Username` | `ážˆáŸ’áž˜áŸ„áŸ‡áž¢áŸ’áž“áž€áž”áŸ’ážšáž¾áž”áŸ’ážšáž¶ážŸáŸ‹` |
| `LOGIN.PASSWORD` | `Password` | `áž–áž¶áž€áŸ’áž™ážŸáž˜áŸ’áž„áž¶ážáŸ‹` |
| `LOGIN.SUBMIT` | `Sign in` | `áž…áž¼áž›áž”áŸ’ážšáž¾` |
| `LOGIN.USERNAME_REQUIRED` | `Username is required.` | `ážáž˜áŸ’ážšáž¼ážœáž±áŸ’áž™áž”áž‰áŸ’áž…áž¼áž›ážˆáŸ’áž˜áŸ„áŸ‡áž¢áŸ’áž“áž€áž”áŸ’ážšáž¾áž”áŸ’ážšáž¶ážŸáŸ‹áŸ”` |
| `LOGIN.PASSWORD_REQUIRED` | `Password is required.` | `ážáž˜áŸ’ážšáž¼ážœáž±áŸ’áž™áž”áž‰áŸ’áž…áž¼áž›áž–áž¶áž€áŸ’áž™ážŸáž˜áŸ’áž„áž¶ážáŸ‹áŸ”` |
| `LOGIN.ERROR_INVALID_CREDENTIALS` | `Invalid username or password.` | `ážˆáŸ’áž˜áŸ„áŸ‡áž¢áŸ’áž“áž€áž”áŸ’ážšáž¾áž”áŸ’ážšáž¶ážŸáŸ‹ áž¬áž–áž¶áž€áŸ’áž™ážŸáž˜áŸ’áž„áž¶ážáŸ‹áž˜áž·áž“ážáŸ’ážšáž¹áž˜ážáŸ’ážšáž¼ážœáŸ”` |
| `LOGIN.ERROR_GENERIC` | `Unable to sign in right now. Please try again.` | `áž˜áž·áž“áž¢áž¶áž…áž…áž¼áž›áž”áŸ’ážšáž¾áž”áž¶áž“áž‘áŸáž“áŸ…áž–áŸáž›áž“áŸáŸ‡áŸ” ážŸáž¼áž˜áž–áŸ’áž™áž¶áž™áž¶áž˜áž˜áŸ’ážáž„áž‘áŸ€ážáŸ”` |
| `HOME.PAGE_TITLE` | `Home` | `áž‘áŸ†áž–áŸážšážŠáž¾áž˜` |
| `HOME.VIEW_ALL` | `View all` | `áž˜áž¾áž›áž‘áž¶áŸ†áž„áž¢ážŸáŸ‹` |
| `HOME.SEE_ALL` | `See all` | `áž˜áž¾áž›áž‘áž¶áŸ†áž„áž¢ážŸáŸ‹` |
| `HOME.NEWS.TITLE` | `News (Last Update)` | `áž–áŸážáŸŒáž˜áž¶áž“ (áž”áž…áŸ’áž…áž»áž”áŸ’áž”áž“áŸ’áž“áž—áž¶áž–áž…áž»áž„áž€áŸ’ážšáŸ„áž™)` |
| `HOME.NEWS.LEGAL_DOCUMENT` | `Legal Document` | `áž¯áž€ážŸáž¶ážšáž…áŸ’áž”áž¶áž”áŸ‹` |
| `HOME.NEWS.TRAINING_INFO` | `Training Info` | `áž–áŸážáŸŒáž˜áž¶áž“ážœáž‚áŸ’áž‚áž”ážŽáŸ’ážáž»áŸ‡áž”ážŽáŸ’ážáž¶áž›` |
| `HOME.NEWS.NOTIFICATION` | `Notification` | `ážŸáŸáž…áž€áŸ’ážáž¸áž‡áž¼áž“ážŠáŸ†ážŽáž¹áž„` |
| `HOME.NEWS.VACANCIES` | `Vacancies` | `áž±áž€áž¶ážŸáž€áž¶ážšáž„áž¶ážš` |
| `HOME.HOLIDAYS.TITLE` | `Upcoming Public Holiday` | `ážáŸ’áž„áŸƒážˆáž”áŸ‹ážŸáž˜áŸ’ážšáž¶áž€áž”áž»ážŽáŸ’áž™áž‡áž¶ážáž·ážáž¶áž„áž˜áž»áž` |
| `HOME.LEAVE_MISSION.TITLE` | `Leave and Mission` | `áž…áŸ’áž”áž¶áž”áŸ‹ážˆáž”áŸ‹ážŸáž˜áŸ’ážšáž¶áž€ áž“áž·áž„áž”áŸážŸáž€áž€áž˜áŸ’áž˜` |
| `HOME.LEAVE_MISSION.TYPE` | `Type:` | `áž”áŸ’ážšáž—áŸáž‘áŸ–` |
| `HOME.LEAVE_MISSION.DATE` | `Date:` | `áž€áž¶áž›áž”ážšáž·áž…áŸ’áž†áŸáž‘áŸ–` |
| `HOME.LEAVE_MISSION.NO_OF_DAY` | `No of Day:` | `áž…áŸ†áž“áž½áž“ážáŸ’áž„áŸƒáŸ–` |
| `HOME.LEAVE_MISSION.DAYS_UNIT` | `Day(s)` | `ážáŸ’áž„áŸƒ` |
| `HOME.LEAVE_MISSION.DELEGATION` | `Delegation:` | `áž¢áŸ’áž“áž€áž‘áž‘áž½áž›áž”áž“áŸ’áž‘áž»áž€áž‡áŸ†áž“áž½ážŸáŸ–` |
| `HOME.LEADER.TITLE` | `Leader Message` | `ážŸáž¶ážšážáŸ’áž“áž¶áž€áŸ‹ážŠáž¹áž€áž“áž¶áŸ†` |
| `HOME.CALENDAR.TITLE` | `Calendar` | `áž”áŸ’ážšážáž·áž‘áž·áž“` |
| `HOME.LINKS.TITLE` | `Link Connection:` | `ážáŸ†ážŽáž—áŸ’áž‡áž¶áž”áŸ‹áŸ–` |
| `HOME.LINKS.VISIT_WEBSITE_LABEL` | `Visit Website:` | `áž‚áŸáž áž‘áŸ†áž–áŸážšáŸ–` |
| `HOME.LINKS.VISIT_WEBSITE_TEXT` | `Visit Website.` | `áž…áž¼áž›áž‘áŸ…áž€áž¶áž“áŸ‹áž‚áŸáž áž‘áŸ†áž–áŸážš` |
| `HOME.LINKS.TV_LABEL` | `TV:` | `áž‘áž¼ážšáž‘ážŸáŸ’ážŸáž“áŸáŸ–` |
| `HOME.LINKS.TV_TEXT` | `TV.` | `áž‘áž¼ážšáž‘ážŸáŸ’ážŸáž“áŸ ARDB` |
| `HOME.LINKS.APPLICATION_LABEL` | `Application:` | `áž€áž˜áŸ’áž˜ážœáž·áž’áž¸áŸ–` |
| `HOME.LINKS.APPLICATION_TEXT` | `Application.` | `áž€áž˜áŸ’áž˜ážœáž·áž’áž¸áž’áž“áž¶áž‚áž¶ážš` |
| `HOME.ERROR_LOAD` | `Unable to load dashboard data.` | `áž˜áž·áž“áž¢áž¶áž…áž‘áž¶áž‰áž™áž€áž‘áž·áž“áŸ’áž“áž“áŸáž™áž•áŸ’áž‘áž¶áŸ†áž„ážŠáž¾áž˜áž”áž¶áž“áž‘áŸáŸ”` |

## 8. Backend (Spring Boot â€” `hrms-host-backend`)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|
| `POST /v1/auth/login` | `kh.com.ardb.hrms.host.auth.AuthController` | `AuthService` + `JwtService` + `BCryptPasswordEncoder` | `UserAccount` â†’ `user_accounts` |
| `GET /v1/dashboard/home` | `kh.com.ardb.hrms.host.dashboard.HomeDashboardController` | `HomeDashboardService` + `JwtService.requireValidToken(authHeader)` | `PublicHoliday` â†’ `public_holidays`, `LeaveMissionEntry` â†’ `dashboard_leave_missions` |

### Backend details
- **Dependency (`pom.xml`):** Add `org.springframework.security:spring-security-crypto` for `BCryptPasswordEncoder`.
- **Configuration (`application.yaml`):** `app.jwt.secret` and `app.jwt.expiration-seconds: 28800`.
- **Flyway migration (`V2__auth_and_home_dashboard.sql`):**
  - Creates & seeds `user_accounts` (`sok.dara` `EMPLOYEE`, `chan.bopha` `HR`, password `Password123!`).
  - Creates & seeds `public_holidays` (8 Cambodian holidays matching `./ui/home-dashboard.jpg` so page 1 shows 7 items and page 2 exercises pagination!).
  - Creates & seeds `dashboard_leave_missions` (6 staff leave/mission rows matching `./ui/home-dashboard.jpg`: Ms. Sok Sreymom, Mr. Dara Vann, Ms. Sreyneang Kim, Mr. Vicheka Lim, Mr. Rithy Sam, plus 1 row on page 2 to exercise pagination!).
- **Error handling (`GlobalExceptionHandler`):** `InvalidCredentialsException` / `UnauthorizedException` â†’ HTTP `401` with `ApiError(code, message)`.

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|
| `hrms-host-backend` | `pom.xml` | Change (add `spring-security-crypto`) |
| `hrms-host-backend` | `src/main/resources/application.yaml` | Change (add `app.jwt.*`) |
| `hrms-host-backend` | `src/main/resources/db/migration/V2__auth_and_home_dashboard.sql` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/common/UnauthorizedException.java` | Create |
| `hrms-host-backend` | `src/main/java/kh/com/ardb/hrms/host/common/GlobalExceptionHandler.java` | Change (handle `UnauthorizedException` â†’ `401`) |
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
