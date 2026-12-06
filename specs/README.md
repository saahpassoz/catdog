# CatDog — Spec-Driven Development (SDD) Living Specifications

This directory is the **single source of truth** for planned, in-progress, and shipped improvements across `catdog-backend` and `catdog-frontend`.

## Why SDD?

Instead of prompting AI agents directly into ad-hoc code edits, every meaningful improvement follows a structured specification contract:

```text
Request -> Specify (spec.md) -> Design & Contract (plan.md) -> Break Down (tasks.md) -> Implement & Verify -> Sync Baseline
```

This prevents:
- Backend/frontend contract drift
- Incomplete domain models or unvalidated endpoints
- Generic "AI Slop UI" without clear design direction
- Unverified changes lacking acceptance criteria

## Directory Structure

```text
specs/
├── README.md                          # This guide & index of specs
├── 000-baseline-architecture.md       # Living baseline architecture & improvement backlog
└── <NNN>-<feature-slug>/              # One folder per feature/improvement
    ├── spec.md                        # Problem, personas, requirements, acceptance criteria
    ├── plan.md                        # Architecture, DB/API contracts, UI direction, test plan
    └── tasks.md                       # Ordered atomic tasks linked to acceptance criteria
```

## Spec Index

| ID | Title | Scope | Status | Path |
| :--- | :--- | :--- | :--- | :--- |
| `000` | Baseline Architecture & Improvement Backlog | Fullstack | Living | [000-baseline-architecture.md](./000-baseline-architecture.md) |
| `001` | CatDog Frontend PWA Refactor & Editorial Redesign | `catdog-frontend` | Verified | [001-frontend-pwa-refactor/spec.md](./001-frontend-pwa-refactor/spec.md) |
| `002` | Fullstack Backend Implementation & Zero-Mock Frontend Integration | Fullstack | Verified | [002-fullstack-backend-and-integration/spec.md](./002-fullstack-backend-and-integration/spec.md) |
| `003` | Docker Containerization & Production Publishing | Deployment + Backend | Verified | [003-docker-deployment/spec.md](./003-docker-deployment/spec.md) |

## Lifecycle Statuses

- `Draft`: Spec is being written or refined.
- `Approved`: Requirements, contracts, and tasks are locked for implementation.
- `In Progress`: Active implementation against `tasks.md`.
- `Verified`: Build, tests, and visual checks passed; acceptance criteria met.
- `Archived`: Superseded or deprecated.
