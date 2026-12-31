# ARDB HRMS — How to Run the Application

Human Resource Management System for ARDB built with **Angular 20** micro-frontends (Webpack Module Federation + NgRx + Angular Material M3 + `ngx-translate`) and **Spring Boot 4.2 / Java 25** backends, following a **Spec-Driven Development (SDD)** workflow.

---

## 1. Prerequisites

- **Node.js** `20+` and **npm** `10+`
- **JDK `25+`** (configured automatically by helper scripts to `C:\Program Files\Java\jdk-27.0.1.1`)
- *(Optional)* **PostgreSQL** if running with the `postgres` profile instead of the default in-memory H2 database (`dev` profile)

---

## 2. Services & Ports Overview

| Layer | App / Service | Directory | Local URL | Purpose |
|-------|---------------|-----------|-----------|---------|
| **Backend** | Host Auth & Home API | `app/hrms-host-backend` | http://localhost:8080/api | JWT login (`/v1/auth/login`) & Home dashboard (`/v1/dashboard/home`) |
| **Backend** | Training API | `app/hrms-training-backend` | http://localhost:8081/api | Training module backend |
| **Backend** | Employee Self-Service API | `app/hrms-ess-backend` | http://localhost:8082/api | Employee Profile (`/v1/employees/me/profile`), document upload, ESS APIs |
| **Frontend (Remote)** | Training App | `app/training-app` | http://localhost:4201 | Exposes `./TrainingModule` (mounted at `/training`) |
| **Frontend (Remote)** | Employee Self-Service App | `app/employee-self-service-app` | http://localhost:4203 | Exposes `./SelfServiceModule` (mounted at `/self-service`) |
| **Frontend (Shell)** | HRMS Host Shell | `app/hrms-host` | http://localhost:4200 | Main entry point: Login, Shell navigation, Home Dashboard, federated remotes |

Useful backend dev tools (when backends are running):
- **Swagger UI:** `http://localhost:<8080|8081|8082>/api/swagger-ui.html`
- **H2 Console (`dev` profile):** `http://localhost:<8080|8081|8082>/api/h2-console`

---

## 3. Quick Start (Run Full Application)

### One-command startup (Windows)

From the repository root, run:

```powershell
.\run-all.cmd
```

This opens all three backends and all three Angular apps in separate command windows.
On the first run, it installs dependencies for any frontend that does not yet have a
`node_modules` directory. Backends use their default `dev` profile with in-memory H2;
PostgreSQL is not required. Once the Host window reports that it is ready, open
**http://localhost:4200**. Close each service window to stop that service.

Prerequisites: Node.js 20+, npm 10+, and Java 25+ available on `PATH` or through `JAVA_HOME`.

### Manual startup

If you prefer separate terminals, start the **backends** first, then the **federated remote frontends** (`:4203` and `:4201`), and finally the **host shell** (`:4200`).

### Step A — Start the Backends (from workspace root `ardb-hrms/`)

Using **PowerShell** or **Command Prompt (`cmd`)**:
```powershell
# Terminal 1 — Host backend (:8080)
.\run-backend.cmd host

# Terminal 2 — ESS backend (:8082)
.\run-backend.cmd ess

# Terminal 3 — Training backend (:8081) [optional unless testing /training APIs]
.\run-backend.cmd training
```

Using **Git Bash**:
```bash
./run-backend.sh host
./run-backend.sh ess
./run-backend.sh training
```

*(Manual alternative without helper script in PowerShell:)*
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
cd app/hrms-host-backend
.\mvnw.cmd spring-boot:run
```

---

### Step B — Start the Angular Micro-Frontends

> **First time only:** Run `npm install` inside `app/hrms-host`, `app/employee-self-service-app`, and `app/training-app`.

Open separate terminals for each frontend app (start remotes before the host):

```powershell
# Terminal 4 — Employee Self-Service remote (:4203)
cd app/employee-self-service-app
npm start
```

```powershell
# Terminal 5 — Training remote (:4201)
cd app/training-app
npm start
```

```powershell
# Terminal 6 — HRMS Host shell (:4200)
cd app/hrms-host
npm start
```

---

### Step C — Open & Sign In

1. Open **http://localhost:4200** in your browser (unauthenticated users redirect to `/login`).
2. Sign in with either seeded demo account (Flyway migration `V2__auth_and_home_dashboard.sql`):

| Role | Username | Password | Employee ID |
|------|----------|----------|-------------|
| **Employee** | `sok.dara` | `Password123!` | `emp-0001` |
| **HR** | `chan.bopha` | `Password123!` | `hr-0001` |

3. Navigate through the app:
   - **Home Dashboard:** `http://localhost:4200/` (News, Upcoming Public Holidays, Leave & Mission, Leader Message, Calendar, Quick Links, `ENG` / `KH` language toggle)
   - **Employee Self-Service & Employee Details:** click the Employee Self-Service icon in the left rail (`http://localhost:4200/self-service`) → click the **Employee Details** tab (`http://localhost:4200/self-service/profile`) to edit General Information, upload a supporting document (`PDF`/`JPG`/`PNG` ≤ `5 MB`), manage Education & Family dialogs, **Save Draft**, or **Review and Submit**
   - **Training App:** click the Training icon or **Training Info** tile (`http://localhost:4200/training`)

> **Standalone ESS Dev Mode:** You can also open `http://localhost:4203/self-service/profile` directly without `hrms-host`; in the `dev` profile, `hrms-ess-backend` automatically falls back to `emp-0001` when no `Authorization: Bearer` header is attached.

---

## 4. Running Against PostgreSQL (Optional)

By default, all three backends run with an in-memory **H2** database (`MODE=PostgreSQL`) and auto-apply Flyway migrations + seed data on startup. To use PostgreSQL instead:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'
$env:DB_URL = 'jdbc:postgresql://localhost:5432/ardb_hrms'
$env:DB_USERNAME = 'postgres'
$env:DB_PASSWORD = 'your_password'
cd app/hrms-host-backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

---

## 5. Running Builds & Automated Tests

### Frontend (`hrms-host`, `employee-self-service-app`, `training-app`)
```powershell
cd app/hrms-host               # or app/employee-self-service-app, app/training-app
npm test                        # Headless Chrome unit tests (Karma / Jasmine)
npm run build                   # Production Module Federation build
```

### Backend (`hrms-host-backend`, `hrms-ess-backend`, `hrms-training-backend`)
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-27.0.1.1'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
cd app/hrms-host-backend        # or app/hrms-ess-backend, app/hrms-training-backend
.\mvnw.cmd verify               # Compiles Java 25, runs Flyway + JUnit 5 / MockMvc tests, packages JAR
```

---

## 6. Workspace Layout & Spec-Driven Development

```text
ardb-hrms/
├── AGENTS.md                   # Global SDD & architecture rules
├── .agents/skills/             # Agent skills (spec, architect, planner, implementer, verifier)
├── run-backend.cmd / .sh       # One-command backend launchers (Windows CMD/PS & Git Bash)
├── docs/                       # Architecture, environments, UI design system, SDD workflow
├── specs/                      # Feature specifications & verification reports (see specs/README.md)
└── app/                        # 3 Angular micro-frontends + 3 Spring Boot backends (see app/README.md)
```

For adding new features (`LR`, `LA`, `AT`), follow [AGENTS.md](AGENTS.md), [specs/README.md](specs/README.md), and [docs/sdd-workflow.md](docs/sdd-workflow.md).
