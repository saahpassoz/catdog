# `<NNN>` — Technical Plan & Contracts

- **Spec**: [spec.md](./spec.md)
- **Status**: Draft | Approved

---

## 1. Architecture Decisions

Summarize key technical choices and trade-offs.

## 2. Backend Design (`catdog-backend`)

### 2.1 Domain & Database Delta
- Entities modified/added:
- EF Core migration name:

### 2.2 API Contracts
| Method | Route | Auth | Request DTO | Response DTO / Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/...` | Public / Bearer | — | `200 OK` `Dto[]` |

### 2.3 Services & DI Registrations
- `I<Name>Service` -> `<Name>Service` (`Scoped`)

## 3. Frontend Design (`catdog-frontend`)

### 3.1 Routes, State & Services
- Routes affected:
- Angular services & TypeScript models:

### 3.2 UI / Visual Direction (`gemini-frontend-design`)
- **Format**: Workspace / Timeline / Form (no marketing hero banner on utility views)
- **Visual Direction & Tokens**: Reference `:root` tokens in `src/styles.css`
- **Typography**: Font pairing & 3-size body scale
- **Anti-AI-Slop Checks**: Zero eyebrow kickers, zero decorative chips/badges, zero nested card cages, single primary CTA per section

## 4. Verification & Test Strategy

- **Backend tests (xUnit)**:
- **Frontend tests (Jasmine/Karma)**:
- **Visual / E2E checks**: Desktop + `390x844` mobile inspection
