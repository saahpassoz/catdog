---
name: sdd-workflow
description: >-
  Spec-Driven Development (SDD) workflow for planning, designing, breaking down,
  implementing, and verifying improvements in the CatDog workspace. Use whenever
  starting a new feature, refactoring, bug fix affecting behavior, API/schema
  change, or UI redesign.
---

# Spec-Driven Development (SDD) Workflow

Follow this five-phase workflow for every non-trivial improvement in `catdog-backend` and/or `catdog-frontend`. Never jump straight into coding without an agreed specification and contract.

## Phase 1: Specify (`specs/<NNN>-<slug>/spec.md`)

1. Check `specs/README.md` and `specs/000-baseline-architecture.md` to understand current state and pick the next sequential 3-digit ID (e.g., `001-backend-core-domain-and-crud`).
2. Create `specs/<NNN>-<slug>/spec.md` using [spec-template.md](./resources/spec-template.md).
3. Define clearly:
   - **Problem Statement & Goal**
   - **Target Persona(s)**: `Tutor(a)`, `Entidade Parceira`, or `Developer/System`
   - **Functional Requirements** (numbered `FR-1`, `FR-2`, ...)
   - **Non-Functional Requirements** (security, performance, accessibility, responsiveness)
   - **Out of Scope** (explicitly prevent scope creep)
   - **Verifiable Acceptance Criteria** (numbered `AC-1`, `AC-2`, ... using Given/When/Then or observable assertions)
4. If requirements are ambiguous, ask clarifying questions before locking the spec.

## Phase 2: Design & Contract (`specs/<NNN>-<slug>/plan.md`)

1. Create `specs/<NNN>-<slug>/plan.md` using [plan-template.md](./resources/plan-template.md).
2. Document concrete technical design before touching code:
   - **Backend Changes**: Domain entity changes, EF Core migrations, DI registrations, service interfaces, REST endpoints (method, route, request/response DTOs, status codes, auth).
   - **Frontend Changes**: Routes, Angular services/models, state management, component tree, and UI direction.
     - For ANY UI/UX work, activate `gemini-frontend-design` (`.agents/skills/gemini-frontend-design/SKILL.md`) and document the visual direction, typography, color tokens, and anti-AI-slop checks in `plan.md`.
   - **Fullstack Contract Alignment**: If both repos are affected, activate `catdog-fullstack-contract` to ensure DTOs and TypeScript interfaces match 1:1.
   - **Test & Verification Strategy**: Specific xUnit tests, Jasmine/Karma specs, build checks, and desktop/mobile visual verification steps.

## Phase 3: Task Breakdown (`specs/<NNN>-<slug>/tasks.md`)

1. Create `specs/<NNN>-<slug>/tasks.md` using [tasks-template.md](./resources/tasks-template.md).
2. Break the plan into ordered, atomic tasks (`T-1`, `T-2`, ...) where each task:
   - Names the exact target files/projects
   - Maps to one or more acceptance criteria (`AC-*`)
   - Has a concrete verification step (build, test, or visual check)

## Phase 4: Implement & Verify

1. Execute `tasks.md` in order, checking off tasks as each is completed and verified.
2. Do not deviate silently from `spec.md` or `plan.md`. If implementation reveals a better design or missing edge case, update `spec.md`/`plan.md` first so specs stay truthful.
3. Run verification suites:
   - Backend (`catdog-backend/`): `dotnet build` and `dotnet test --verbosity normal`
   - Frontend (`catdog-frontend/`): `npm run build` and `npm test -- --watch=false`
   - UI changes: Run the pre-delivery checklist and desktop + `390x844` mobile visual critique from `gemini-frontend-design`.

## Phase 5: Sync Living Documentation

1. Update `specs/<NNN>-<slug>/spec.md` status to `Verified`.
2. Add or update the entry in `specs/README.md`.
3. Update `specs/000-baseline-architecture.md` to reflect new entities, endpoints, routes, and resolved technical debt.
