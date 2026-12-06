# `000` — CatDog Baseline Architecture & Improvement Backlog

- **Status**: Living Baseline
- **Last Audited**: 2026-12-05
- **Scope**: `catdog-backend` + `catdog-frontend`

---

## 1. Product Overview

**CatDog** is a Brazilian Portuguese (`pt-BR`) pet care and life-timeline web application connecting two user personas:
1. **Tutor(a)** (Pet Owner): Registers and selects pets (e.g., dogs and cats), views a chronological timeline of care events and memories, and creates new pet events with photos and notes.
2. **Entidade Parceira** (Partner Entity — veterinary clinics, pet shops, groomers, hotels, daycares): Logs service/care events onto a pet's timeline on behalf of the partner business.

---

## 2. Current Workspace Architecture

### 2.1 `catdog-backend` (.NET 10.0 / ASP.NET Core / EF Core 10 / SQLite & SQL Server)

- **Solution**: `catdog-backend/catdog-backend.sln` *(Upgraded to `net10.0` in Spec `002`)*
- **Projects**:
  - `catdog-backend-api`: ASP.NET Core Web API (`Program.cs`, Swashbuckle Swagger UI with Bearer JWT security definition, 6 thin REST controllers, global RFC 7807 `ProblemDetails` exception handler, CORS policy `CatDogFrontend` for `http://localhost:4200`, `UseStaticFiles()` serving `wwwroot/uploads/`, dev HTTP on `http://localhost:5044`).
  - `catdog-backend-domain`: EF Core 10 `Context` supporting SQLite (`catdog.db`, default local dev) and SQL Server (production via `Database:Provider`), `DbInitializer` with `EnsureCreatedAsync` + idempotent seed data (`10 TipoEvento`, `4 Entidade`, `2` demo accounts + demo pets/events), 5 nullable-clean domain models, `Dtos/`, and 5 async DI-registered services.
  - `catdog-backend-tests`: xUnit 2.9 test suite with **12 passing unit & `WebApplicationFactory` integration tests** backed by in-memory SQLite.

#### Current Domain Models (`catdog-backend-domain/models/`)
| Entity | Current Properties | Notes |
| :--- | :--- | :--- |
| `Usuario` | `Id`, `Nome`, `Email` (unique), `SenhaHash`, `Perfil`, `CpfCnpj?`, `AvatarUrl?`, `EntidadeId?`, `CriadoEm` | PBKDF2 password hashing via `PasswordHasher<Usuario>`; optional link to `Entidade` |
| `Entidade` | `Id`, `Nome`, `Tipo`, `Cnpj?`, `Endereco?`, `Telefone?`, `CriadoEm` | Seeded with 4 partner entities; auto-created when an `Entidade Parceira` registers |
| `Animal` | `Id`, `Nome`, `Especie`, `Raca`, `Peso` (`decimal`), `DataNascimento`, `FotoUrl?`, `UsuarioId`, `CriadoEm` | Required FK `UsuarioId` (Cascade); cascades delete to `Eventos` |
| `TipoEvento` | `Id`, `Nome` (unique), `Icone`, `Cor`, `CorFundo` | Seeded idempotently with 10 canonical CatDog categories (`Saúde`..`Outros`) |
| `Evento` | `Id`, `DataEvento`, `AnimalId`, `TipoEventoId`, `EntidadeId?`, `CriadoPorUsuarioId`, `CriadoPorPerfil`, `Legenda`, `FotoUrl?`, `CriadoEm` | Explicit FKs, nullable `EntidadeId`, server-derived `CriadoPorPerfil` |

#### Current API Endpoints (`catdog-backend-api/Controllers/`)
| Controller | Route | Methods | Auth & State |
| :--- | :--- | :--- | :--- |
| `AuthController` | `/api/auth` | `POST /register`, `POST /login`, `GET /me` | Public (`register`/`login`), Bearer (`me`); returns JWT + `UsuarioDto` |
| `TipoEventoController` | `/api/tipos-evento` | `GET` | Public; returns 10 seeded `TipoEventoDto` items |
| `EntidadeController` | `/api/entidades` | `GET`, `GET /{id}`, `POST` | Public (`GET`), Bearer (`POST`) |
| `AnimalController` | `/api/animais` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` | Bearer; tutor-scoped ownership + partner pet lookup (`?busca=`) |
| `EventoController` | `/api/eventos` | `GET`, `GET /{id}`, `POST`, `DELETE /{id}` | Bearer; filters (`animalId`, `tipoEventoId`, `entidadeId`, `busca`), ownership checks |
| `UploadsController` | `/api/uploads` | `POST` | Bearer; `multipart/form-data` (max 5 MB JPEG/PNG/WebP) served at `/uploads/<file>` |

### 2.2 `catdog-frontend` (Angular 14 PWA / Editorial Design System)

- **Build & Test**: Angular CLI 14 (`npm run build`, `npm test -- --watch=false --browsers=ChromeHeadless`) with **47 passing Karma/Jasmine unit specs** (`HttpClientTestingModule`) and `pt-BR` locale data registered.
- **PWA Capability** *(Verified in Spec `001`)*: `@angular/service-worker` (`ngsw-config.json`, `ngsw.json`, `ngsw-worker.js`), `src/manifest.webmanifest`, 10 PNG icons, and `PwaService`.
- **Styling**: Custom `:root` design tokens and shared UI primitives in `src/styles.css` (`Fraunces` + `Plus Jakarta Sans`, warm gallery paper `#FAF8F5`, botanical teal `#0E7C86`, WCAG AA contrast, zero component style-budget errors).
- **Live API Integration** *(Verified in Spec `002`)*: Zero hardcoded mock users, pets, events, or lookup catalogs. `environment.ts` targets `http://localhost:5044/api`, `AuthInterceptor` attaches JWT Bearer tokens and handles `401` redirects, and `AuthService`, `UploadService`, `PetService`, and `EventoService` consume live REST endpoints with `pt-BR` loading, empty, and error states.

#### Current Routes & Components
| Route | Component | Current State |
| :--- | :--- | :--- |
| `""` | `LoginComponent` | Real email/password **Entrar** and **Criar conta** modes for `Tutor(a)` and `Entidade Parceira`, Reactive Forms, JWT `AuthService`, and PWA install trigger. |
| `app-home-tutor` | `HomeTutorComponent` | Protected by `AuthGuard`. Live pet rail (`GET /api/animais`), active pet summary, "Novo pet" modal with `UploadService` photo upload (`POST /api/uploads` + `POST /api/animais`), loading/empty/error states, and `<app-pet>` timeline. |
| `app-home-entidade` | `HomeEntidadeComponent` | Protected by `AuthGuard`. Partner workspace hosting `<app-menu>`, embedded `<app-evento [embedded]="true">`, and live "Registros recentes" feed (`GET /api/eventos`) with `DELETE /api/eventos/{id}` confirmation. |
| `app-pet` | `PetComponent` | Protected by `AuthGuard`. Live chronological timeline filtered by active pet, API-backed `TipoEvento` `<select>`, and search input, with photo display and inline delete confirmation. |
| `app-evento` | `EventoComponent` | Protected by `AuthGuard`. Reactive Form populated from `/api/animais`, `/api/tipos-evento`, and `/api/entidades`, client-side JPEG resize + `POST /api/uploads`, and `POST /api/eventos`. |
| *(shared)* | `MenuComponent` | Responsive PWA App Shell: single-line sticky desktop topbar + mobile fixed bottom nav, PWA install trigger, and logout action clearing reactive service state. |

---

## 3. Resolved Technical Debt & Remaining Backlog

### Resolved in Specs `001` & `002`
- ~~**Unregistered DI Services & Stub Implementations**~~ *(Resolved in Spec `002`)*: All 5 services implemented asynchronously and registered in DI.
- ~~**Backend API Integration & Hardcoded Frontend Mocks**~~ *(Resolved in Spec `002`)*: All hardcoded users, pets, events, catalogs, and `localStorage` data stores removed; live REST API + CORS + `AuthInterceptor` wired end-to-end.
- ~~**Configuration, Naming & Middleware Defects**~~ *(Resolved in Spec `002`)*: Fixed `Evento.cs` filename, `Authentication:Google` key, Swagger title, `UseStaticFiles()`, removed `WeatherForecast*`.
- ~~**Incomplete Domain Models & Local DB Setup**~~ *(Resolved in Spec `002`)*: Completed all 5 models, upgraded backend to `.NET 10`, added SQLite local dev + `DbInitializer` idempotent seed.
- ~~**Authentication, Authorization & Automated Tests**~~ *(Resolved in Spec `002`)*: Implemented JWT Bearer auth + PBKDF2 password hashing, `ProblemDetails`, 12 xUnit backend tests, and 47 Karma/Jasmine frontend specs.
- ~~**UI/UX Overhaul & Core Frontend Flows**~~ *(Resolved in Spec `001`)*: Editorial PWA redesign and full Tutor/Partner flows.

### Remaining / Future Enhancements (P2)
1. **Production EF Core Migrations & Cloud Media Storage**: Generate SQL Server migrations when deploying to Azure/SQL Server and move `/api/uploads` storage to cloud object storage (Azure Blob / S3).
2. **External OAuth (Google)**: Provision OAuth credentials via User Secrets / Key Vault and add Google token exchange to `/api/auth`.
3. **Angular Major Version Upgrade**: Plan structured upgrade from Angular 14 to current Angular LTS and optimize initial bundle size (`996 kB` -> `< 500 kB`).

---

## 4. SDD Roadmap

- ~~`001-frontend-pwa-refactor`~~ *(Verified)*: Installable Angular PWA, editorial redesign (`gemini-frontend-design`), reactive services, route guards, and unit/browser verification.
- ~~`002-fullstack-backend-and-integration`~~ *(Verified)*: `.NET 10` backend domain/CRUD/JWT/uploads/SQLite implementation, zero-mock frontend integration, 12 xUnit + 47 Karma/Jasmine tests, and live fullstack E2E verification.
- ~~`003-docker-deployment`~~ *(Verified)*: Multi-stage `Dockerfile` (Node 22 + .NET 10 SDK/ASP.NET), `.dockerignore`, `docker-compose.yml` with persistent volumes (`/app/data`, `/app/wwwroot/uploads`), and ASP.NET Core SPA hosting (`UseDefaultFiles`, `MapFallbackToFile`, `ForwardedHeaders`, `/health`).
