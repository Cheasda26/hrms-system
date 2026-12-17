# ARDB HRMS — Workspace

Human Resource Management System for ARDB. Angular 20 micro-frontends (Webpack Module Federation) + Java 25 / Spring Boot 4.2 backends, built with a **spec-driven, agentic workflow**.

Current focus: **employee-self-service-app** (`/self-service`, port `4203`) + **hrms-ess-backend** (port `8082`).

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
└── app/                      # Frontend & backend repositories (each with its own git history)
    ├── hrms-host/
    ├── training-app/
    ├── employee-self-service-app/
    ├── hrms-host-backend/
    ├── hrms-training-backend/
    └── hrms-ess-backend/
```

## Getting started
1. Verify the Angular 20 micro-frontends and Spring Boot backends in `app/` (see [app/README.md](app/README.md)).
2. Fill in `specs/employee-self-service/<feature>/ticket.md` for the first feature.
3. Run the **spec-agent** skill → approve `requirements.md`.
4. Run the **architect-agent** skill → approve `design.md` + `api.openapi.yaml`.
5. Run the **planner-agent** skill → review `tasks.md`.
6. Run **implementer-agent** per task, then **verifier-agent** → PR.

See [docs/sdd-workflow.md](docs/sdd-workflow.md) for details.
