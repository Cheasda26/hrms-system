# AGENTS.md — ARDB HRMS (Spec-Driven Development)

These rules apply to **every** agent (spec, architect, planner, implementer, verifier) working in this workspace.

## 0. Golden rule
**No feature code is written until the feature's spec is approved.**
A feature is "approved" for a phase only when the status field at the top of the file says `Status: Approved`.

## 1. Workflow gates (in order — never skip)
| # | Role | Reads | Writes | Gate |
|---|------|-------|--------|------|
| 1 | Spec agent | `ticket.md`, existing code | `requirements.md` | Human approves |
| 2 | Architect agent | `requirements.md`, codebase | `design.md`, `api.openapi.yaml` | Human approves |
| 3 | Planner agent | `design.md`, `requirements.md` | `tasks.md` | Human reviews |
| 4 | Implementer agent(s) | one task from `tasks.md` | code + tests | ng build / ng test pass |
| 5 | Verifier agent | diff, `requirements.md`, `tasks.md` | `verification.md`, ticks tasks | → PR review |

Each step reads only the outputs of the previous step(s) and writes the input for the next one.

## 2. Frontend rules (Angular apps)
- Use **Angular 20 standalone components** (no new NgModules except the federated `SelfServiceModule` / `TrainingModule` entry points that already exist).
- Use **NgRx** (actions, reducer, effects, selectors) for feature state. No ad-hoc state in services.
- Add **ngx-translate keys to every language file** (`assets/i18n/*.json`). Never hard-code UI text.
- **Keep shared libraries `singleton: true`** in the Module Federation config (`webpack.config.js`). Do not add or bump shared deps without it being in the task.
- Do not change what the remote exposes in `webpack.config.js` unless `design.md` says so.
- Use Angular Material / CDK components before writing custom UI.

## 3. Backend rules (Spring Boot)
- The OpenAPI file in the feature folder is the **contract**. Frontend and backend both implement it; neither changes it without updating the spec and re-approval.
- Endpoints are versioned under `/v1/...`.

## 4. Scope discipline
- **Change only the files listed in the current task.** If another file must change, stop and ask.
- One implementer = one task. Implementers may run in parallel only when tasks touch different apps/repos.

## 5. Definition of Done (per task)
A task is done only when **all** are true:
1. `ng build` passes for the affected app (or `mvn verify` for the backend).
2. `ng test` passes for the affected app.
3. **Every acceptance criterion linked to the task has at least one test** that references its ID (e.g. `// AC-LR-03`).
4. The verifier agent has marked it PASS in `verification.md`.

## 6. When unclear
**If the spec is unclear, stop and ask instead of guessing.** Record the question under "Open Questions" in the relevant spec file.

## 7. ID conventions
- Feature codes: `HS` (home screen), `EP` (employee profile), `LR` (leave request), `LA` (leave approval), `AT` (attendance tracking).
- User story: `US-<CODE>-<nn>` · Acceptance criterion: `AC-<CODE>-<nn>` · Task: `T-<CODE>-<nn>`.
- Acceptance criteria use EARS style: *"WHEN <trigger>, THE SYSTEM SHALL <response>."*
