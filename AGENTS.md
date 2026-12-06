---
description: Workspace-level Antigravity agent rules for the CatDog platform, enforcing Spec-Driven Development (SDD) across catdog-backend and catdog-frontend.
---

# CatDog Workspace — Antigravity Agent Guide (SDD)

## 1. Workspace Topology

This workspace hosts the **CatDog** pet care & life-timeline platform (`pt-BR`) across two sibling Git repositories:

| Directory | Stack | Responsibility | Repo-Specific Rules |
| :--- | :--- | :--- | :--- |
| `catdog-backend/` | .NET 6 (ASP.NET Core Web API, EF Core 6, SQL Server, xUnit) | Domain models, persistence, authentication, REST API | [catdog-backend/AGENTS.md](./catdog-backend/AGENTS.md) |
| `catdog-frontend/` | Angular 14, TypeScript 4.7, Bootstrap 5, PrimeNG 14, Karma/Jasmine | Tutor & Partner Entity web UI, pet timelines, event logging | [catdog-frontend/AGENTS.md](./catdog-frontend/AGENTS.md) |
| `specs/` | Markdown (Living Specifications) | SDD specifications, architecture baseline, plans, and task checklists | [specs/README.md](./specs/README.md) |

> **Important**: `catdog-backend/` and `catdog-frontend/` are separate Git repositories. Never assume a single Git root covers both; run `git` commands inside the respective repository.

---

## 2. Spec-Driven Development (SDD) Mandate

All non-trivial improvements, bug fixes affecting behavior, schema changes, API changes, and UI redesigns MUST follow the **Spec-Driven Development (SDD)** lifecycle before writing production code.

### SDD Lifecycle (Mandatory Sequence)
1. **Specify** (`specs/<NNN>-<slug>/spec.md`): Define the problem, user personas (`Tutor(a)` / `Entidade Parceira`), functional & non-functional requirements, out-of-scope boundaries, and verifiable acceptance criteria.
2. **Design & Contract** (`specs/<NNN>-<slug>/plan.md`): Define architecture decisions, EF Core / DB schema deltas, REST API request/response DTO contracts, frontend routes/state/UI direction, and test strategy.
3. **Break Down Tasks** (`specs/<NNN>-<slug>/tasks.md`): Produce ordered, atomic, verifiable implementation tasks mapped to acceptance criteria.
4. **Implement & Verify**: Execute tasks strictly against the approved spec and plan. Run build, unit/integration tests, and visual verification (for UI changes).
5. **Sync Living Specs**: Update [specs/000-baseline-architecture.md](./specs/000-baseline-architecture.md) and the feature spec status when implementation completes.

Activate the **`sdd-workflow`** skill (`.agents/skills/sdd-workflow/SKILL.md`) whenever starting or updating an SDD feature or improvement.

### Exemption Rule
Trivial single-file fixes (typos, comment updates, formatting) do not require a new `specs/<NNN>-<slug>/` folder, but must still pass builds/tests and must not silently alter API or domain contracts.

---

## 3. Domain Ubiquitous Language (`pt-BR` Codebase)

Preserve domain terminology consistently across specs, backend, and frontend:
- **Tutor(a)** (`Usuario`): Pet owner who registers pets and tracks their life/health timeline.
- **Entidade Parceira** (`Entidade`): Partner business (veterinary clinic, pet shop, groomer, hotel, daycare) that logs service events for pets.
- **Pet / Animal** (`Animal`): A companion animal (dog, cat, etc.) belonging to a Tutor.
- **Evento** (`Evento`): A chronological timeline entry on a pet's history (date, pet, event type, optional partner entity, caption/notes, photos).
- **Tipo de Evento** (`TipoEvento`): Event category (`Saúde`, `Estética`, `Creche`, `Hotel`, `Alimentos`, `Acessórios`, `Cuidador`, `Dog Walker`, `Pet Sitter`, `Outros`).

---

## 4. Specialized Skills in This Workspace

Use progressive disclosure — activate the relevant skill when working in its domain:

- **`sdd-workflow`** (`.agents/skills/sdd-workflow/SKILL.md`): End-to-end SDD procedure and templates (`spec.md`, `plan.md`, `tasks.md`).
- **`gemini-frontend-design`** (`.agents/skills/gemini-frontend-design/SKILL.md`): **Mandatory** for all UI/UX creation, redesign, layout, styling, and visual polish in `catdog-frontend/`. Enforces bespoke craft and eliminates generic "AI Slop UI".
- **`catdog-fullstack-contract`** (`.agents/skills/catdog-fullstack-contract/SKILL.md`): Keeps backend DTOs/Swagger contracts and frontend TypeScript models/services synchronized.

---

## 5. Cross-Cutting Engineering Guardrails

- **No silent contract drift**: Any change to a backend endpoint, route, or DTO requires updating the spec contract and the corresponding frontend model/service.
- **No fabricated data in production flows**: Replace hardcoded mock data (`Sabrina Passos`, `Bento`, `Lolita`, `Pet Love`, `Clinica XYZ`) with real API integration as features are implemented per spec.
- **Security & secrets**: Never commit OAuth `ClientId`/`ClientSecret`, connection strings with credentials, or tokens to `appsettings.json` or `environment*.ts`.
- **Verification before completion**: Never claim an improvement is complete without running the relevant build and test suite (`dotnet build` / `dotnet test`, `npm run build` / `npm test`) and visually verifying UI changes.
