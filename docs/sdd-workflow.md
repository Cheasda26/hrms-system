# Spec-Driven Development Workflow

```mermaid
flowchart LR
  T["ticket.md"] --> S["Spec agent"] --> R["requirements.md"]
  R --> G1{"You approve"}
  G1 --> A["Architect agent"] --> D["design.md + api.openapi.yaml"]
  D --> G2{"You approve"}
  G2 --> P["Planner agent"] --> K["tasks.md"]
  K --> G3{"You review"}
  G3 --> I["Implementer agents (1 task each, parallel across apps)"]
  I --> V["Verifier agent"] --> VR["verification.md + ticked tasks"]
  VR --> PR["PR review"]
```

## Feature folder
```
specs/<app>/<feature>/
├── ticket.md            # Input: the ticket / your brief
├── requirements.md      # Spec agent — user stories + EARS acceptance criteria
├── design.md            # Architect — components, routes, NgRx, service, permissions, MF exposes
├── api.openapi.yaml     # Architect — contract with Spring Boot backend
├── tasks.md             # Planner — small ordered tasks, each linked to ACs
└── verification.md      # Verifier — PASS/FAIL per AC and per task
```

## Status values (top of each file)
`Draft` → `In Review` → `Approved` (or `Changes Requested`).
An agent may only start when its input file is `Approved`.

## How to run a phase in Antigravity
Open this workspace and ask, e.g.:
- "Use the **spec-agent** skill for `specs/employee-self-service/leave-request`."
- "Use the **architect-agent** skill for leave-request."
- "Use the **planner-agent** skill for leave-request."
- "Use the **implementer-agent** skill for task T-LR-03."
- "Use the **verifier-agent** skill for leave-request."

## Traceability
`US-LR-01` → `AC-LR-01..n` → `T-LR-xx (covers AC-LR-…)` → test names contain `AC-LR-…` → `verification.md` row.
