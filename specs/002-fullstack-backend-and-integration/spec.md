# `002` — Fullstack Backend Implementation & Zero-Mock Frontend Integration

- **Status**: Verified
- **Owner**: Architect / Backend / Frontend
- **Scope**: Fullstack (`catdog-backend` + `catdog-frontend`)
- **Created**: 2026-12-05

---

## 1. Problem Statement & Goal

Today, `catdog-frontend` implements a polished PWA UI for `Tutor(a)` and `Entidade Parceira` personas, but **100% of its runtime data is mocked in memory and `localStorage`**:
- `AuthService` and `LoginComponent` hardcode demo users (`Sabrina Passos`, `Pet Love Clínica`) and mock Google login with zero backend calls or JWT tokens.
- `PetService` hardcodes `Bento` and `Lolita` (`INITIAL_PETS`) and swallows API errors in fire-and-forget calls.
- `EventoService` hardcodes `TIPOS_EVENTO_CATALOG`, `ENTIDADES_PARCEIRAS_CATALOG`, and `INITIAL_EVENTOS`, never fetching from the API.
- Photos are stored as large base64 data URIs inside `localStorage`.

Meanwhile, `catdog-backend` cannot serve these flows:
- All 4 domain services (`AnimalService`, `EntidadeService`, `EventoService`, `UsuarioService`) are unimplemented stubs throwing `NotImplementedException` and are not registered in DI.
- Domain models (`Entidade`, `TipoEvento`, `Animal`, `Evento`, `Usuario`) are incomplete, `models/ Evento.cs` has a leading space in its filename, and `Context.cs` targets SQL Server with no local database engine installed.
- The solution targets `net6.0`, which has no runtime installed on the local environment (only `.NET 10` runtime is installed), preventing `dotnet run` and `dotnet test` from executing.
- There is no real authentication, authorization, CORS policy, file upload endpoint, DTO layer, or test coverage.

**Goal**: Implement a complete, runnable, database-backed REST API in `catdog-backend` (upgraded to `.NET 10` with zero-setup SQLite local dev persistence + SQL Server compatibility) and eliminate **every single hardcoded/mock dataset and localStorage-only fallback** in `catdog-frontend`, delivering true end-to-end persistence for both `Tutor(a)` and `Entidade Parceira` workflows.

---

## 2. Target Personas

- [x] `Tutor(a)` (Pet Owner)
- [x] `Entidade Parceira` (Veterinary Clinic / Pet Shop / Groomer / Hotel / Daycare)
- [x] `System / Developer`

---

## 3. Functional Requirements

### Authentication & Accounts
- **FR-1 (Account Registration)**: Users can register an account via `POST /api/auth/register` with `nome`, `email`, `senha`, `perfil` (`Tutor(a)` or `Entidade Parceira`), and optional partner fields (`cpfCnpj`, `tipoEntidade`, `endereco`, `telefone`). Registering as `Entidade Parceira` automatically creates and links an `Entidade` record. Duplicate emails return `409 Conflict`.
- **FR-2 (Email/Password Login & JWT Session)**: Users can authenticate via `POST /api/auth/login` with `email` and `senha`, receiving a signed JWT Bearer token and `Usuario` profile. `GET /api/auth/me` validates and returns the authenticated user's profile.
- **FR-3 (Frontend Auth & Interceptor)**: `LoginComponent` supports both **Entrar** (Login) and **Criar conta** (Register) modes for `Tutor(a)` and `Entidade Parceira` without pre-filled hardcoded names or mocked Google OAuth. `AuthInterceptor` attaches `Authorization: Bearer <token>` to API requests and redirects to `/` on `401 Unauthorized`.

### Lookup Catalogs & Seed Data
- **FR-4 (Event Types Catalog)**: `GET /api/tipos-evento` returns the 10 canonical CatDog `TipoEvento` records (`Saúde`, `Estética`, `Creche`, `Hotel`, `Alimentos`, `Acessórios`, `Cuidador`, `Dog Walker`, `Pet Sitter`, `Outros`) with `id`, `nome`, `icone`, `cor`, `corFundo`, seeded idempotently in the database on startup.
- **FR-5 (Partner Entities Catalog)**: `GET /api/entidades` returns persisted `Entidade` records (`id`, `nome`, `tipo`, `cnpj`, `endereco`, `telefone`), seeded with initial partner businesses on first startup and updated whenever new `Entidade Parceira` accounts register.

### Pet Management (`Animais`)
- **FR-6 (Pet CRUD)**: Authenticated `Tutor(a)` users can list their own pets (`GET /api/animais`), register a new pet (`POST /api/animais`), update a pet (`PUT /api/animais/{id}`), and delete a pet (`DELETE /api/animais/{id}`, cascading to its events).
- **FR-7 (Partner Pet Lookup)**: Authenticated `Entidade Parceira` users can list pets (`GET /api/animais`, with optional `?busca=`) so they can select a client's pet when recording a service event.

### Timeline & Event Management (`Eventos`)
- **FR-8 (Event Listing & Filtering)**: `GET /api/eventos` returns chronological events (newest `dataEvento` first) with joined metadata (`animalNome`, `tipoEventoNome`, `entidadeNome`, `criadoPorPerfil`), supporting query filters `animalId`, `tipoEventoId`, `entidadeId`, and `busca` (free-text search on `legenda`, `tipoEventoNome`, `entidadeNome`, `animalNome`).
- **FR-9 (Event Creation & Deletion)**: Authenticated `Tutor(a)` and `Entidade Parceira` users can create events (`POST /api/eventos`) and delete authorized events (`DELETE /api/eventos/{id}` — allowed for the pet's owner or the event creator). Server derives `criadoPorPerfil` and default `entidadeId` from JWT claims.

### Photo Upload & Serving
- **FR-10 (Image Upload)**: Authenticated users can upload pet and event photos via `POST /api/uploads` (`multipart/form-data`, max `5 MB`, JPEG/PNG/WebP), persisted to disk under `wwwroot/uploads/` and served via static files at `/uploads/<filename>`.

### Zero-Mock Frontend Integration
- **FR-11 (Eliminate All Hardcoded/Mock Data)**: Remove `INITIAL_PETS`, `INITIAL_EVENTOS`, `TIPOS_EVENTO_CATALOG`, `ENTIDADES_PARCEIRAS_CATALOG`, `DEFAULT_NAMES`, mocked `AuthService.login`, mocked `entrarComGoogle`, and `localStorage` data stores (`catdog_pets_v1`, `catdog_eventos_v1`). All views load live data from `catdog-backend` and display localized `pt-BR` loading, empty, and error states.

---

## 4. Non-Functional Requirements

- **Security / Auth**: Passwords hashed with ASP.NET Core `PasswordHasher<Usuario>` (PBKDF2); JWT Bearer authentication on all mutating and user-scoped endpoints; strict ownership checks (`403 Forbidden` on unauthorized mutations); standard `ProblemDetails` (`application/problem+json`) error responses; CORS restricted to configured frontend origins; no committed OAuth/JWT production secrets.
- **Database & Local Runnability**: Backend upgraded to `.NET 10` (`net10.0`) to match installed SDK/runtime. Default local dev provider is SQLite (`catdog.db`) with automatic schema creation and idempotent seeding so `dotnet run` works out of the box with zero manual DB setup; SQL Server remains supported via configuration.
- **Accessibility / Localization (`pt-BR`)**: All validation messages, loading indicators, empty states, and API error banners in natural Brazilian Portuguese (`pt-BR`), preserving WCAG AA contrast and `gemini-frontend-design` anti-AI-slop standards.
- **Reliability & Testing**: Comprehensive xUnit service and HTTP integration tests in `catdog-backend-tests` (using in-memory SQLite) and updated Karma/Jasmine unit specs in `catdog-frontend` (using `HttpClientTestingModule`).

---

## 5. Out of Scope

- External Google OAuth login flow (remains optional/disabled until OAuth credentials are provisioned via User Secrets).
- Cloud object storage (S3/Azure Blob) for uploaded images (local `wwwroot/uploads/` suffices for this milestone).
- Real-time WebSockets / push notifications.
- Upgrading Angular 14 to a newer major Angular version.

---

## 6. Acceptance Criteria

- **AC-1 (Backend Build, Test & Run)**: In `catdog-backend/`, `dotnet build` succeeds with 0 errors and 0 nullable/CS8618 warnings, `dotnet test --verbosity normal` passes all xUnit unit & integration tests, and `dotnet run` starts cleanly on `http://localhost:5044` with Swagger UI and seeded SQLite database.
- **AC-2 (Auth End-to-End)**: Registering a new `Tutor(a)` or `Entidade Parceira` via `POST /api/auth/register` and logging in via `POST /api/auth/login` returns a valid JWT; calling `GET /api/animais` without a token returns `401 Unauthorized`; calling with the Bearer token returns `200 OK`.
- **AC-3 (Pet & Event Persistence)**: Creating a pet with an uploaded photo (`POST /api/uploads` + `POST /api/animais`) and creating a timeline event (`POST /api/eventos`) persists to SQLite, survives page reload and API restart, and deleting them (`DELETE /api/eventos/{id}`, `DELETE /api/animais/{id}`) removes them from the database.
- **AC-4 (Lookup Catalogs from API)**: `GET /api/tipos-evento` returns all 10 seeded event types and `GET /api/entidades` returns seeded + newly registered partner entities; frontend dropdowns and timeline icons/colors are populated exclusively from these endpoints.
- **AC-5 (Zero Hardcoded Data in Frontend)**: Searching `catdog-frontend/src/app/` reveals zero hardcoded demo users (`Sabrina Passos`), pets (`Bento`, `Lolita`), events (`INITIAL_EVENTOS`), or static catalogs (`TIPOS_EVENTO_CATALOG`, `ENTIDADES_PARCEIRAS_CATALOG`).
- **AC-6 (Frontend Build & Tests)**: In `catdog-frontend/`, `npm run build` succeeds with 0 errors and `npm test -- --watch=false --browsers=ChromeHeadless` passes 100% of specs.
- **AC-7 (Partner Entity Flow)**: Logging in as an `Entidade Parceira` displays the partner workspace, loads pets/types from the API, creates a service event linked to that partner entity, and displays the partner's recent logs with working delete confirmation.
