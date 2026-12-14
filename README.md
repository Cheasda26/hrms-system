# ARDB HRMS — Workspace

Human Resource Management System for ARDB. Angular 20 micro-frontends (Webpack Module Federation) + Java/Spring Boot backend, built with a **spec-driven, agentic workflow**.

Current focus: **employee-self-service-app** (`/self-service`, port 4203).

## Layout
```
ardb-hrms/
├── AGENTS.md                 # Rules every agent must follow
├── .agents/skills/           # The 5 agent roles (spec, architect, planner, implementer, verifier)
├── docs/                     # Architecture, environments, SDD workflow
├── specs/
│   ├── _templates/           # Copy these when starting a new feature
│   └── employee-self-service/
│       ├── leave-request/
│       ├── leave-approval/
│       └── attendance-tracking/
└── repos/                    # Clone the code repos here (not committed with specs)
    ├── hrms-host/
    ├── training-app/
    ├── employee-self-service-app/
    └── hrms-ess-backend/     # New Spring Boot service (to be created)
```

## Getting started
1. Verify the three Angular 20 micro-frontend repos in `repos/` (see [repos/README.md](repos/README.md)).
2. Fill in `specs/employee-self-service/<feature>/ticket.md` for the first feature.
3. Run the **spec-agent** skill → approve `requirements.md`.
4. Run the **architect-agent** skill → approve `design.md` + `api.openapi.yaml`.
5. Run the **planner-agent** skill → review `tasks.md`.
6. Run **implementer-agent** per task, then **verifier-agent** → PR.

See [docs/sdd-workflow.md](docs/sdd-workflow.md) for details.
