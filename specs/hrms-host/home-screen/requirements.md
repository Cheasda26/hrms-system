# Requirements — Home Screen

- **Status:** Approved
- **Feature code:** HS
- **App(s):** hrms-host (`app/hrms-host`), hrms-host-backend (`app/hrms-host-backend`)
- **Source ticket:** ./ticket.md
- **UI references:** ./ui/home-dashboard.jpg · ../../../docs/ui-design-system.md
- **Author:** spec-agent · **Approver:** <you>

## 1. Summary
`hrms-host` is the authenticated micro-frontend shell for ARDB HRMS, styled with the `HRMSRD` Figma design system (`docs/ui-design-system.md`, ARDB Green `#006837` and `#F5F7FA` canvas). Employees (`EMPLOYEE`) and HR staff (`HR`) sign in on a single `/login` screen backed by `hrms-host-backend` (`POST /v1/auth/login`) and land on the 3-column **Home Dashboard** (`./ui/home-dashboard.jpg`, backed by `GET /v1/dashboard/home`), featuring a left white icon rail, a rounded `#006837` top header bar (`ENG`/`KH` language pill, notifications, user initials avatar + username/role + logout), organization dashboard widgets (News tiles, Upcoming Public Holidays, Leave & Mission feed, Leader Message, Calendar, Link Connection), and federated routing/auth sharing (`human_resources/AuthService`) into `employee-self-service-app` (`/self-service`) and `training-app` (`/training`).

## 2. Actors & permissions
| Actor | Description | Role / Permission keys |
|-------|-------------|------------------------|
| Employee | Standard ARDB staff member logging in to view the Home Dashboard and access self-service (including Employee Profile `EP`, Leave, Attendance) and training modules. | Role: `EMPLOYEE` · Permissions: `ESS_VIEW`, `TRAINING_VIEW` |
| HR | Human Resources staff member logging in to view the Home Dashboard and access self-service, training, and HR/approver views exposed in remote modules. | Role: `HR` · Permissions: `ESS_VIEW`, `ESS_APPROVE`, `TRAINING_VIEW`, `TRAINING_APPROVE` |

## 3. User stories & acceptance criteria

### US-HS-01 — Authenticate via unified login screen
**As an** Employee or HR user, **I want** to sign in with my username and password on a single login screen, **so that** the system authenticates my identity and loads my `EMPLOYEE` or `HR` role automatically.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-HS-01 | WHEN an unauthenticated user submits valid credentials on `/login`, THE SYSTEM SHALL send `POST /v1/auth/login` to `hrms-host-backend`, store the returned JWT access token and `AuthUser` profile (including `EMPLOYEE` or `HR` role), and navigate to `/`. |
| AC-HS-02 | IF `POST /v1/auth/login` returns HTTP `401` (invalid username or password), THEN THE SYSTEM SHALL keep the user on `/login` and display a translated invalid-credentials alert styled with `--hrms-status-error` (`#DC2626`). |
| AC-HS-03 | IF `username` or `password` is blank when interacting with `/login`, THEN THE SYSTEM SHALL block submission and display translated required-field validation messages. |
| AC-HS-04 | WHEN `hrms-host-backend` runs its Flyway migrations, THE SYSTEM SHALL seed active demo accounts `sok.dara` / `Password123!` (`EMPLOYEE`) and `chan.bopha` / `Password123!` (`HR`) capable of authenticating via `POST /v1/auth/login` with a `28800`-second (8-hour) JWT lifetime. |

### US-HS-02 — Route protection, session persistence, and logout
**As an** HRMS user, **I want** protected routes to require login, my session to survive a browser refresh, and a clear way to log out, **so that** my account stays secure without forcing re-login on every reload.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-HS-05 | WHEN an unauthenticated user navigates to `/`, `/self-service`, or `/training`, THE SYSTEM SHALL block activation via `authGuard` and redirect to `/login`. |
| AC-HS-06 | WHEN an authenticated user navigates to `/login`, THE SYSTEM SHALL block activation via `unauthGuard` and redirect to `/`. |
| AC-HS-07 | WHEN an authenticated user reloads the browser tab while holding a non-expired stored session, THE SYSTEM SHALL rehydrate authentication state synchronously on startup so `isAuthenticated()` remains `true` without redirecting to `/login`. |
| AC-HS-08 | WHEN an authenticated user triggers Logout from the top header user menu/control, THE SYSTEM SHALL clear the persisted session and NgRx auth state and redirect to `/login`. |

### US-HS-03 — View the Figma Home Dashboard and navigate the HRMS shell
**As an** authenticated Employee or HR user, **I want** a cohesive ARDB green shell header, left icon navigation rail, and 3-column Home Dashboard (`./ui/home-dashboard.jpg`), **so that** I can see company updates, holidays, colleagues on leave/mission, and launch Employee Self-Service or Training in one click.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-HS-09 | WHILE a user is authenticated, THE SYSTEM SHALL render the Figma shell (`docs/ui-design-system.md`) using Angular Material layout components (`MatSidenavContainer`, `MatSidenav`, `MatNavList` with `a[mat-list-item]` for Home `/`, Employee Self-Service `/self-service`, and Training `/training`, `MatToolbar` for the `#006837` top header bar, `MatButtonToggleGroup` for `ENG`/`KH`, `MatIconButton` for notifications/messages, and `MatButton` + `MatMenu` for user initials/name/role and Logout). |
| AC-HS-10 | WHEN the user selects `ENG` or `KH` in the top header `MatButtonToggleGroup`, THE SYSTEM SHALL switch `TranslateService` to `'en'` or `'km'` and update the checked `MatButtonToggle`. |
| AC-HS-11 | WHEN an authenticated user opens `/`, THE SYSTEM SHALL fetch `GET /v1/dashboard/home` from `hrms-host-backend` via NgRx and render the 3-column Home Dashboard using Angular Material `MatCard`, `MatList`/`MatNavList`, `MatChip`, `MatPaginator`, and `MatCalendar` components: (1) **News (Last Update)** `MatCard` with 2×2 `MatRipple` action buttons (`Legal Document`, `Training Info`, `Notification`, `Vacancies`), (2) **Upcoming Public Holiday** `MatCard` + `MatList` + `MatPaginator`, (3) **Leave and Mission** `MatCard` + `MatList` + `MatPaginator`, (4) **Leader Message** `MatCard`, (5) **Calendar** `MatCard` wrapping Angular Material `MatCalendar` (`provideNativeDateAdapter()`), and (6) **Link Connection** `MatCard` + `MatNavList`. |
| AC-HS-12 | WHEN the user changes page on either `MatPaginator` (Upcoming Public Holiday or Leave and Mission) or navigates/selects dates in `MatCalendar`, THE SYSTEM SHALL update the displayed page of records or selected calendar date/month via NgRx state. |
| AC-HS-13 | WHEN an authenticated user clicks the Employee Self-Service icon in the left rail or Training icon / `Training Info` tile, THE SYSTEM SHALL navigate to `/self-service` (lazy-loading federated `employee-self-service-app/SelfServiceModule`) or `/training` (lazy-loading federated `training-app/TrainingModule`). |

### US-HS-04 — Share authenticated identity and role with remote micro-frontends
**As a** remote micro-frontend (`employee-self-service-app` or `training-app`), **I want** to read the logged-in user, role (`EMPLOYEE` vs. `HR`), permissions, and JWT token from `human_resources/AuthService`, **so that** features like Employee Profile (`EP`), Leave Request (`LR`), and Leave Approval (`LA`) know who is signed in without re-authenticating.

| ID | Acceptance criterion (EARS) |
|----|-----------------------------|
| AC-HS-14 | WHILE a user is authenticated, THE SYSTEM SHALL expose `currentUser()` (`id`, `username`, `fullName`, `roles`, `permissions`), `accessToken()`, `isAuthenticated()`, `hasRole(role)`, and `hasPermission(permission)` via the federated `./AuthService` (`human_resources/AuthService`) singleton. |
| AC-HS-15 | WHILE no user is authenticated, THE SYSTEM SHALL hide the left icon rail and authenticated top header controls on `/login`, and `AuthService` SHALL report `isAuthenticated() === false`, `currentUser() === null`, and `accessToken() === null`. |

## 4. Data
| Entity / field | Type | Required | Rules / validation |
|----------------|------|----------|--------------------|
| `LoginRequest` (`username`, `password`) | `object` | Yes | Both non-blank (`username` `1..100`, `password` `1..128`), password never returned |
| `UserAccount` (`id`, `username`, `passwordHash`, `fullName`, `roles`, `permissions`, `active`) | JPA Entity (`user_accounts`) | Yes | BCrypt hash; seeded with `sok.dara` (`EMPLOYEE`) and `chan.bopha` (`HR`) |
| `LoginResponse` (`accessToken`, `tokenType`, `expiresIn`, `user`) | `object` | Yes | HS256 JWT, `expiresIn = 28800`, `user: AuthUser` |
| `HomeDashboardResponse` | `object` | Yes | Returned by `GET /v1/dashboard/home`: `newsTiles[]`, `publicHolidays[]`, `leaveAndMissions[]`, `leaderMessage`, `quickLinks[]` |
| `PublicHolidayItem` (`id`, `nameEn`, `nameKm`, `dateLabelEn`, `dateLabelKm`, `startDate`, `endDate`) | JPA Entity / DTO (`public_holidays`) | Yes | Ordered by `startDate ASC`; Flyway-seeded with Cambodian public holidays matching `./ui/home-dashboard.jpg` |
| `LeaveMissionFeedItem` (`id`, `employeeName`, `initials`, `avatarUrl?`, `type`, `startDate`, `endDate`, `dayCount`, `delegation`) | JPA Entity / DTO (`dashboard_leave_missions`) | Yes | Ordered by `startDate ASC`; Flyway-seeded with sample entries matching `./ui/home-dashboard.jpg` |
| `LeaderMessageDto` (`titleEn`, `titleKm`, `quoteEn`, `quoteKm`, `leaderName`, `bannerSubtitle`) | DTO | Yes | Leadership quote/card data displayed in right column |
| `QuickLinkDto` (`code`, `labelKey`, `url`) | DTO | Yes | `Visit Website`, `TV`, `Application` links |

## 5. Non-functional
- **Angular Material-First UI (`AGENTS.md` Rule 2 & `docs/ui-design-system.md` Section 5):** All UI cards, shell drawers, toolbars, lists, language toggles, paginators, and calendars must use Angular Material / CDK components (`MatSidenavContainer`, `MatNavList`, `MatToolbar`, `MatButtonToggleGroup`, `MatCard`, `MatList`, `MatPaginator`, `MatCalendar`, `MatFormField`, `MatButton`, `MatMenu`, `MatChipsModule`) — never raw HTML `<section>`/`<div>` cards, raw `<select>`/`<button>` controls, or custom `<div>` calendar/paginator grids.
- **Material 3 Theme & Minimal SCSS:** Map the 23 `HRMSRD` Figma tokens (`#006837` primary, `#F5F7FA` background, `#FFFFFF` surface, `#E2E8F0` outline, `#DC2626` error, corner radii) to `--mat-sys-*` CSS variables in `src/styles.scss`. Component `.scss` files must contain **layout grid/flex spacing only** (`< 1.5 kB`), delegating component visuals and interactive states to Angular Material.
- **i18n:** All UI labels, card titles, buttons, role badges, and validation/error messages must exist in both `public/assets/i18n/en.json` and `public/assets/i18n/km.json`.
- **State management:** Both `auth` state and `homeDashboard` state in `hrms-host` must use **NgRx** (actions, reducer, effects, selectors) — no ad-hoc state in services (`AGENTS.md` Rule 2).
- **Module Federation:** `hrms-host/webpack.config.js` continues exposing `./AuthService` under `human_resources`; shared deps remain `singleton: true`.
- **Responsive layout:** The 3-column Home Dashboard grid (`News + Holidays` | `Leave and Mission` | `Leader Message + Calendar + Links`) collapses gracefully to 2 columns on tablet and 1 column on narrow viewports.

## 6. Out of scope
- Employee Details / Profile form (`General Information`, `Education`, `Family` — tracked separately as feature `EP` in `specs/employee-self-service/employee-profile/`).
- Forgot Password / Reset Password and admin CRUD for holidays/news.

## 7. Open questions
- None — all UI tokens, dashboard widgets, backend seeding, and Employee Profile (`EP`) feature boundaries are confirmed.
