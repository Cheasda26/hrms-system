# Ticket — Home Screen

- **Feature code:** HS
- **App:** hrms-host (`/`, shell on `:4200`) + hrms-host-backend (`:8080/api`)
- **Priority:** P0 — Foundation shell & Home Dashboard connecting to `employee-self-service-app` (`/self-service`) and `training-app` (`/training`).

## What I want
Employees and HR users log in through `hrms-host` and land on the **ARDB HRMS Home Dashboard** (`./ui/home-dashboard.jpg`), styled with the `HRMSRD` Figma design tokens (`docs/ui-design-system.md`), from which they can view organization dashboard widgets and navigate to `employee-self-service-app` (including Employee Profile/Details, Leave, Attendance) and `training-app`.

## Decisions (resolved before spec)
- [x] **Login UI:** One shared login form at `/login` (username + password, styled with ARDB Green `#006837` design tokens); the authenticated user's account determines whether their role is `EMPLOYEE` or `HR`.
- [x] **Authentication source:** Real backend authentication via `hrms-host-backend` (`POST /v1/auth/login` returning a JWT + user profile & roles), with Flyway-seeded demo `EMPLOYEE` (`sok.dara`) and `HR` (`chan.bopha`) accounts.
- [x] **Figma Shell Layout (`./ui/home-dashboard.jpg` & `docs/ui-design-system.md`):**
  - **Left white icon rail sidebar** with ARDB logo at top and icon navigation items (Home `/`, Employee Self-Service / Employee Details `/self-service`, Training `/training`, etc.) showing active green (`#006837`) indicator + `10%` green tint.
  - **Top rounded `#006837` green header bar** displaying current page title, segmented `ENG` / `KH` language pill toggle, notification & message icons, user avatar initials circle + username/role, and Logout action.
- [x] **Figma Home Dashboard Widgets (`GET /v1/dashboard/home` from `hrms-host-backend`):**
  1. **News (Last Update):** 2×2 quick-action tiles (`Legal Document`, `Training Info` → `/training`, `Notification`, `Vacancies`).
  2. **Upcoming Public Holiday:** Paginated list of upcoming holidays (title + formatted date/range, alternating white and `10%` green rows, page indicator + prev/next controls).
  3. **Leave and Mission:** Paginated feed of staff currently/upcoming on leave or mission (initials/avatar, employee name, leave type, start → end date, number of days, delegation).
  4. **Leader Message:** Featured ARDB leadership message/banner card.
  5. **Calendar:** Interactive monthly calendar widget (month & year selectors, day grid highlighting the selected/current day in `#006837`).
  6. **Link Connection:** Quick external/internal links (`Visit Website`, `TV`, `Application`).
- [x] **Role behavior & federated `AuthService`:** Both `EMPLOYEE` and `HR` can open `/self-service` and `/training`. `hrms-host` exposes the logged-in user, token, and role helpers via `human_resources/AuthService` so remotes unlock Employee Details, Leave, Attendance, and HR/approver views.
- [x] **Session & guards:** Persist session across refresh, protect `/`, `/self-service`, `/training` with `authGuard` (redirecting to `/login`), protect `/login` with `unauthGuard`, and support toolbar Logout.
- [x] **Employee Details boundary:** Employee Details (`General Info`, `Education`, `Family`) is tracked as its own ESS feature `specs/employee-self-service/employee-profile/` (`EP`), navigated to via `/self-service` from the host icon rail.

## References
- `./ui/home-dashboard.jpg`
- `docs/ui-design-system.md`
- `app/hrms-host/src/app/app.ts`, `app.html`, `app.scss`, `app.routes.ts`
- `app/hrms-host/src/app/pages/home/home.page.ts`
- `app/hrms-host/src/app/core/auth/auth.service.ts`, `auth.guard.ts`
- `app/hrms-host/webpack.config.js`, `public/mf.manifest.json`
- `app/hrms-host-backend/`
