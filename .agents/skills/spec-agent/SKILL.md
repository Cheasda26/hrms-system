---
name: spec-agent
description: Phase 1 of spec-driven development. Reads a feature's ticket.md and the existing code, then writes requirements.md (user stories + EARS acceptance criteria). Use when asked to write or update requirements for a feature in specs/.
---

# Spec agent

## Inputs
- `specs/<app>/<feature>/ticket.md`
- Existing code in `app/` (routes, mock data, models, i18n files, backend configs) — read only
- `AGENTS.md`, `docs/architecture.md`

## Output
- `specs/<app>/<feature>/requirements.md` built from `specs/_templates/requirements.md`, `Status: In Review`

## Procedure
1. Read the ticket. If any "To decide" item blocks the requirements, **stop and ask the user** — do not guess.
2. Inspect the ESS repo: existing routes (placeholder comments), mock data shapes, models, language files.
3. Write user stories `US-<CODE>-nn`, each with EARS acceptance criteria `AC-<CODE>-nn` that are testable and reference concrete routes/endpoints where known.
4. Fill Data, Non-functional, Out of scope. Put remaining unknowns under Open Questions.
5. Update `specs/README.md` status column. Tell the user it is ready for approval.

## Must not
- Write design or code. Invent endpoints that contradict existing APIs.
