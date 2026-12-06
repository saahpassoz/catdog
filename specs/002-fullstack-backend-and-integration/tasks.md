# `002` — Implementation Tasks

- **Spec**: [spec.md](./spec.md)
- **Plan**: [plan.md](./plan.md)

---

## Backend Tasks (`catdog-backend`)

- [x] **T-1** *(AC-1)*: Upgrade `catdog-backend-api.csproj`, `catdog-backend-domain.csproj`, and `catdog-backend-tests.csproj` to `net10.0` with matching EF Core 10 (Sqlite + SqlServer), `Microsoft.AspNetCore.Authentication.JwtBearer`, Swashbuckle, and xUnit + `Microsoft.AspNetCore.Mvc.Testing` packages; remove `WeatherForecast.cs` and `WeatherForecastController.cs`.
  - **Verify**: `dotnet restore` and `dotnet build` succeed with 0 errors.

- [x] **T-2** *(AC-1, AC-4)*: Fix `models/ Evento.cs` -> `models/Evento.cs`; complete domain entities (`Usuario`, `Entidade`, `Animal`, `TipoEvento`, `Evento`) with explicit FKs, `decimal Peso`, and nullable-clean annotations; configure `Context.cs` via `DbContextOptions<Context>` and Fluent API relationships/indexes; implement `DbInitializer` with `EnsureCreatedAsync` and idempotent seed data (10 `TipoEvento`, 4 `Entidade`, 2 demo `Usuario` accounts with hashed passwords, demo `Animal` & `Evento` rows).
  - **Verify**: `dotnet build` produces 0 CS8618 warnings.

- [x] **T-3** *(AC-2, AC-3, AC-4)*: Create Request/Response DTOs under `catdog-backend-domain/Dtos/` with DataAnnotations validation matching `plan.md` `camelCase` contracts; implement async services (`AuthService`, `TipoEventoService`, `EntidadeService`, `AnimalService`, `EventoService`) with ownership checks, filtering, and `CancellationToken` propagation.
  - **Verify**: `dotnet build` succeeds cleanly.

- [x] **T-4** *(AC-1, AC-2, AC-3, AC-4)*: Refactor controllers (`AuthController`, `TipoEventoController`, `EntidadeController`, `AnimalController`, `EventoController`, `UploadsController`) to be thin, service-backed, and annotated with `[Authorize]` and `[ProducesResponseType]`; configure `Program.cs` (DI registrations, SQLite/SqlServer provider switch, JWT Bearer auth, CORS policy for `http://localhost:4200`, `UseStaticFiles()` for `wwwroot/uploads/`, Swagger Bearer security definition, global `ProblemDetails` exception handling, optional Google OAuth fix).
  - **Verify**: `dotnet run` starts on `http://localhost:5044`, Swagger loads, and `GET /api/tipos-evento` returns 10 seeded items.

- [x] **T-5** *(AC-1, AC-2, AC-3, AC-4)*: Implement comprehensive xUnit unit and `WebApplicationFactory` integration tests in `catdog-backend-tests/` covering Auth (register/login/409/401/me), Lookups, Animal CRUD + ownership/partner access, Evento CRUD + filters + ownership, and Image Upload validation.
  - **Verify**: `dotnet test --verbosity normal` passes 100% of tests.

---

## Frontend Tasks (`catdog-frontend`)

- [x] **T-6** *(AC-2, AC-5)*: Update `src/environments/environment.ts` (`apiUrl: 'http://localhost:5044/api'`) and `src/environments/environment.prod.ts` (`apiUrl: '/api'`); align `src/app/core/models/` (`usuario.model.ts`, `animal.model.ts`, `evento.model.ts`) to numeric IDs and exact `plan.md` DTOs; implement `AuthInterceptor` and register it in `AppModule`.
  - **Verify**: TypeScript compiles cleanly with `npm run build`.

- [x] **T-7** *(AC-2, AC-3, AC-4, AC-5)*: Rewrite `AuthService` (real JWT `/api/auth/login`, `/api/auth/register`, `/api/auth/me`), create `UploadService` (`POST /api/uploads`), and rewrite `PetService` and `EventoService` to consume live REST endpoints exclusively — deleting all hardcoded mock data (`INITIAL_PETS`, `INITIAL_EVENTOS`, `TIPOS_EVENTO_CATALOG`, `ENTIDADES_PARCEIRAS_CATALOG`, `localStorage` pet/event stores).
  - **Verify**: Grep confirms zero hardcoded mock users/pets/events/catalogs in `src/app/core/services/`.

- [x] **T-8** *(AC-2, AC-3, AC-5, AC-7)*: Update `LoginComponent` (real email/senha Login & Register modes for `Tutor(a)` and `Entidade Parceira`, remove `DEFAULT_NAMES` and mocked Google button), `HomeTutorComponent`, `PetComponent`, `EventoComponent`, `HomeEntidadeComponent`, and `MenuComponent` to wire async API observables, upload resized photos via `UploadService`, and display `pt-BR` loading, empty, and error states while respecting `gemini-frontend-design` and Angular style budgets.
  - **Verify**: `npm run build` succeeds with 0 errors and 0 component style-budget errors.

- [x] **T-9** *(AC-6)*: Update and add Karma/Jasmine unit tests across services (`AuthService`, `AuthInterceptor`, `UploadService`, `PetService`, `EventoService`) and components using `HttpClientTestingModule`.
  - **Verify**: `npm test -- --watch=false --browsers=ChromeHeadless` passes 100% of specs.

---

## Documentation & Spec Sync

- [x] **T-10**: After backend and frontend verification complete, update `specs/002-fullstack-backend-and-integration/spec.md` status to `Verified`, update `specs/README.md`, and update `specs/000-baseline-architecture.md`.
