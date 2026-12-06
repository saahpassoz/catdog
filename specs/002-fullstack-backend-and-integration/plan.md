# `002` — Technical Plan & Contracts

- **Spec**: [spec.md](./spec.md)
- **Status**: Approved

---

## 1. Architecture Decisions

1. **Upgrade `catdog-backend` to `.NET 10` (`net10.0`)**: The host machine has `.NET 10.0.115` SDK and `Microsoft.AspNetCore.App 10.0.15` runtime installed (no `net6.0` runtime). Upgrading all three projects (`catdog-backend-api`, `catdog-backend-domain`, `catdog-backend-tests`) to `net10.0` with compatible EF Core 10, Swashbuckle, JwtBearer, and xUnit packages enables native `dotnet build`, `dotnet test`, and `dotnet run`.
2. **Dual-Provider EF Core (`Sqlite` Default Local Dev + `SqlServer` Production)**: Configure `Context` via `AddDbContext<Context>` in `Program.cs` (removing hardcoded `OnConfiguring` SQL Server call). When `Database:Provider` is `"Sqlite"` (default), use `Data Source=catdog.db`. On startup, `DbInitializer.InitializeAsync` ensures the schema exists (`EnsureCreatedAsync`) and runs idempotent seed data (`10 TipoEvento`, `4 Entidade`, `2 Demo Usuario` accounts, and sample demo `Animal`/`Evento` rows only when tables are empty).
3. **JWT Bearer Authentication + PBKDF2 Password Hashing**: Use `Microsoft.AspNetCore.Identity.PasswordHasher<Usuario>` for password hashing and `Microsoft.AspNetCore.Authentication.JwtBearer` for stateless Bearer tokens. Keep Google OAuth strictly optional (registered only when `Authentication:Google:ClientId` and `ClientSecret` are non-empty) and fix the `"Authectication:Google"` typo. Remove `WeatherForecast.cs` and `WeatherForecastController.cs`.
4. **Local HTTP Dev Origin**: Standardize backend dev URL on `http://localhost:5044` (from `launchSettings.json`) and set `catdog-frontend/src/environments/environment.ts` `apiUrl: 'http://localhost:5044/api'`. Configure CORS policy `"CatDogFrontend"` allowing `http://localhost:4200` and `http://127.0.0.1:4200`. Skip `UseHttpsRedirection()` in `Development` so HTTP dev requests and CORS preflights never fail on untrusted local certs.
5. **Local Disk Photo Upload (`POST /api/uploads`)**: Instead of storing base64 data URIs in the database, `HomeTutorComponent` and `EventoComponent` resize selected images on canvas to JPEG `Blob`/`File`, upload them via `POST /api/uploads` (`multipart/form-data`), and submit the returned image URL in `fotoUrl`. Backend saves files to `wwwroot/uploads/` and serves them via `app.UseStaticFiles()`.
6. **Consistent Numeric IDs & `camelCase` JSON**: All backend primary/foreign keys are `int`; all frontend models align to `number` IDs and ASP.NET Core default `camelCase` JSON property names.
7. **Global Exception Handling & `ProblemDetails`**: Register `AddProblemDetails()` and a global exception handler middleware returning RFC 7807 `ProblemDetails` (`400`, `401`, `403`, `404`, `409`, `500`) with `pt-BR` error messages.

---

## 2. Backend Design (`catdog-backend`)

### 2.1 Domain & Database Delta (`catdog-backend-domain/models/`)

Fix filename `models/ Evento.cs` -> `models/Evento.cs`. All entities satisfy `<Nullable>enable</Nullable>` with zero CS8618 warnings.

| Entity | Properties | Relationships & Constraints |
| :--- | :--- | :--- |
| `Usuario` | `int Id`, `string Nome`, `string Email`, `string SenhaHash`, `string Perfil` (`"Tutor(a)"` \| `"Entidade Parceira"`), `string? CpfCnpj`, `string? AvatarUrl`, `int? EntidadeId`, `DateTime CriadoEm` | Unique index on `Email`; optional FK `EntidadeId` -> `Entidade.Id`; `ICollection<Animal> Animais` |
| `Entidade` | `int Id`, `string Nome`, `string Tipo`, `string? Cnpj`, `string? Endereco`, `string? Telefone`, `DateTime CriadoEm` | `ICollection<Evento> Eventos` |
| `Animal` | `int Id`, `string Nome`, `string Especie` (`"Cão"` \| `"Gato"` \| `"Outro"`), `string Raca`, `decimal Peso`, `DateTime DataNascimento`, `string? FotoUrl`, `int UsuarioId`, `DateTime CriadoEm` | Required FK `UsuarioId` -> `Usuario.Id` (Cascade); `ICollection<Evento> Eventos` (Cascade on delete) |
| `TipoEvento` | `int Id`, `string Nome`, `string Icone`, `string Cor`, `string CorFundo` | Unique index on `Nome`; seeded with IDs 1..10 |
| `Evento` | `int Id`, `DateTime DataEvento`, `int AnimalId`, `int TipoEventoId`, `int? EntidadeId`, `int CriadoPorUsuarioId`, `string CriadoPorPerfil`, `string Legenda`, `string? FotoUrl`, `DateTime CriadoEm` | Required FKs `AnimalId` (Cascade), `TipoEventoId` (Restrict), `CriadoPorUsuarioId` (Restrict); Optional FK `EntidadeId` (SetNull) |

#### Seed Data (`DbInitializer.SeedAsync`)
- **`TipoEvento` (10 rows, IDs 1..10)**:
  1. `Saúde` (`pi pi-heart`, `#B42318`, `#FEF3F2`)
  2. `Estética` (`pi pi-sparkles`, `#0E7C86`, `#E4F5F7`)
  3. `Creche` (`pi pi-sun`, `#B54708`, `#FFFAEB`)
  4. `Hotel` (`pi pi-home`, `#5925DC`, `#F4F3FF`)
  5. `Alimentos` (`pi pi-shopping-bag`, `#067647`, `#ECFDF3`)
  6. `Acessórios` (`pi pi-tag`, `#C11574`, `#FDF2FA`)
  7. `Cuidador` (`pi pi-user`, `#175CD3`, `#EFF8FF`)
  8. `Dog Walker` (`pi pi-compass`, `#026AA2`, `#F0F9FF`)
  9. `Pet Sitter` (`pi pi-shield`, `#363F72`, `#F8F9FC`)
  10. `Outros` (`pi pi-bookmark`, `#4F474C`, `#F2EFE9`)
- **`Entidade` (4 initial partner rows)**:
  1. `Pet Love Estética & Banho` (`Estética`, `Rua Augusta, 1420 — São Paulo, SP`, `(11) 98765-4321`)
  2. `Clínica Veterinária Vida Animal` (`Clínica Veterinária`, `Av. Paulista, 890 — São Paulo, SP`, `(11) 3456-7890`)
  3. `Quintal Feliz Creche & Hotel` (`Creche e Hotel`, `Rua dos Pinheiros, 512 — São Paulo, SP`, `(11) 99123-4567`)
  4. `Passeio Seguro Dog Walker` (`Dog Walker`, `Vila Madalena — São Paulo, SP`, `(11) 97654-3210`)
- **Demo Accounts (seeded only if `Usuarios` table is empty)**:
  - Tutor: `sabrina.passos@catdog.app` / `CatDog@123` (`Sabrina Passos`, `Tutor(a)`) — owns seeded demo pets `Bento` (Cão, Golden Retriever, 28.4 kg) and `Lolita` (Gato, Siamês, 4.1 kg) with 4 initial timeline events.
  - Entidade Parceira: `contato@petlove.catdog.app` / `CatDog@123` (`Pet Love Estética & Banho`, `Entidade Parceira`, `EntidadeId = 1`).

---

### 2.2 API Contracts (`camelCase` JSON)

All errors return RFC 7807 `ProblemDetails` (`{ type, title, status, detail, errors? }`). Dates use ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ssZ`).

| Method | Route | Auth | Request DTO | Response DTO / Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `RegisterRequestDto` | `201 Created` `AuthResponseDto` \| `400` \| `409` |
| `POST` | `/api/auth/login` | Public | `LoginRequestDto` | `200 OK` `AuthResponseDto` \| `400` \| `401` |
| `GET` | `/api/auth/me` | Bearer | — | `200 OK` `UsuarioDto` \| `401` |
| `GET` | `/api/tipos-evento` | Public | — | `200 OK` `TipoEventoDto[]` |
| `GET` | `/api/entidades` | Public | — | `200 OK` `EntidadeDto[]` |
| `GET` | `/api/entidades/{id}` | Public | — | `200 OK` `EntidadeDto` \| `404` |
| `POST` | `/api/entidades` | Bearer | `EntidadeCreateDto` | `201 Created` `EntidadeDto` \| `400` |
| `GET` | `/api/animais` | Bearer | Query: `busca?` | `200 OK` `AnimalDto[]` \| `401` |
| `GET` | `/api/animais/{id}` | Bearer | — | `200 OK` `AnimalDto` \| `401` \| `403` \| `404` |
| `POST` | `/api/animais` | Bearer | `AnimalCreateDto` | `201 Created` `AnimalDto` \| `400` \| `401` |
| `PUT` | `/api/animais/{id}` | Bearer | `AnimalUpdateDto` | `200 OK` `AnimalDto` \| `400` \| `403` \| `404` |
| `DELETE` | `/api/animais/{id}` | Bearer | — | `204 No Content` \| `403` \| `404` |
| `GET` | `/api/eventos` | Bearer | Query: `animalId?`, `tipoEventoId?`, `entidadeId?`, `busca?` | `200 OK` `EventoDto[]` \| `401` |
| `GET` | `/api/eventos/{id}` | Bearer | — | `200 OK` `EventoDto` \| `403` \| `404` |
| `POST` | `/api/eventos` | Bearer | `EventoCreateDto` | `201 Created` `EventoDto` \| `400` \| `403` \| `404` |
| `DELETE` | `/api/eventos/{id}` | Bearer | — | `204 No Content` \| `403` \| `404` |
| `POST` | `/api/uploads` | Bearer | `multipart/form-data` (`file`) | `201 Created` `UploadResponseDto` \| `400` |

#### Exact DTO Schemas (`catdog-backend-domain/Dtos/`)

```json
// RegisterRequestDto
{
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "senha": "MinhaSenha@123",
  "perfil": "Tutor(a)",
  "cpfCnpj": "123.456.789-00",
  "tipoEntidade": "Clínica Veterinária",
  "endereco": "Rua Exemplo, 100",
  "telefone": "(11) 99999-9999"
}

// LoginRequestDto
{
  "email": "maria@exemplo.com",
  "senha": "MinhaSenha@123"
}

// AuthResponseDto
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresAt": "2026-12-06T08:00:00Z",
  "usuario": {
    "id": 1,
    "nome": "Maria Silva",
    "email": "maria@exemplo.com",
    "perfil": "Tutor(a)",
    "cpfCnpj": "123.456.789-00",
    "avatarUrl": null,
    "entidadeId": null
  }
}

// TipoEventoDto
{
  "id": 1,
  "nome": "Saúde",
  "icone": "pi pi-heart",
  "cor": "#B42318",
  "corFundo": "#FEF3F2"
}

// EntidadeDto
{
  "id": 1,
  "nome": "Pet Love Estética & Banho",
  "tipo": "Estética",
  "cnpj": null,
  "endereco": "Rua Augusta, 1420 — São Paulo, SP",
  "telefone": "(11) 98765-4321"
}

// AnimalCreateDto / AnimalUpdateDto
{
  "nome": "Bento",
  "especie": "Cão",
  "raca": "Golden Retriever",
  "peso": 28.4,
  "dataNascimento": "2021-05-14T00:00:00Z",
  "fotoUrl": "http://localhost:5044/uploads/abc123.jpg"
}

// AnimalDto
{
  "id": 1,
  "nome": "Bento",
  "especie": "Cão",
  "raca": "Golden Retriever",
  "peso": 28.4,
  "dataNascimento": "2021-05-14T00:00:00Z",
  "fotoUrl": "http://localhost:5044/uploads/abc123.jpg",
  "usuarioId": 1,
  "tutorNome": "Sabrina Passos"
}

// EventoCreateDto
{
  "dataEvento": "2026-12-05T14:30:00Z",
  "animalId": 1,
  "tipoEventoId": 1,
  "entidadeId": 2,
  "legenda": "Vacina V10 anual aplicada sem reações.",
  "fotoUrl": "http://localhost:5044/uploads/xyz789.jpg"
}

// EventoDto
{
  "id": 1,
  "dataEvento": "2026-12-05T14:30:00Z",
  "animalId": 1,
  "animalNome": "Bento",
  "tipoEventoId": 1,
  "tipoEventoNome": "Saúde",
  "entidadeId": 2,
  "entidadeNome": "Clínica Veterinária Vida Animal",
  "legenda": "Vacina V10 anual aplicada sem reações.",
  "fotoUrl": "http://localhost:5044/uploads/xyz789.jpg",
  "criadoPorUsuarioId": 1,
  "criadoPorPerfil": "Tutor(a)"
}

// UploadResponseDto
{
  "url": "http://localhost:5044/uploads/abc123.jpg"
}
```

### 2.3 Services & DI Registrations (`Program.cs`)
- `IAuthService` -> `AuthService` (`Scoped`)
- `ITipoEventoService` -> `TipoEventoService` (`Scoped`)
- `IEntidadeService` -> `EntidadeService` (`Scoped`)
- `IAnimalService` -> `AnimalService` (`Scoped`)
- `IEventoService` -> `EventoService` (`Scoped`)
- `IPasswordHasher<Usuario>` -> `PasswordHasher<Usuario>` (`Scoped`)
- All controllers are thin (`[ApiController]`), inject only services (never `Context`), use `async Task<ActionResult<...>>` with `CancellationToken`, and declare `[ProducesResponseType]` attributes.

---

## 3. Frontend Design (`catdog-frontend`)

### 3.1 Environments, Models & Services
- **Environments**:
  - `src/environments/environment.ts`: `apiUrl: 'http://localhost:5044/api'`
  - `src/environments/environment.prod.ts`: `apiUrl: '/api'`
- **Models (`src/app/core/models/`)**:
  - `usuario.model.ts`: `PerfilUsuario`, `Usuario` (`id: number`, `nome`, `email`, `perfil`, `cpfCnpj?`, `avatarUrl?`, `entidadeId?: number | null`), `LoginRequestDto`, `RegisterRequestDto`, `AuthResponseDto`.
  - `animal.model.ts`: `Especie`, `Animal` (`id: number`, `nome`, `especie`, `raca`, `peso: number`, `dataNascimento: string`, `fotoUrl?: string | null`, `usuarioId: number`, `tutorNome?: string`), `AnimalCreateDto`, `AnimalUpdateDto`.
  - `evento.model.ts`: `TipoEvento` (`id: number`, `nome`, `icone`, `cor`, `corFundo`), `Entidade` (`id: number`, `nome`, `tipo`, `cnpj?`, `endereco?`, `telefone?`), `Evento` (`id: number`, `dataEvento`, `animalId: number`, `animalNome`, `tipoEventoId: number`, `tipoEventoNome`, `entidadeId?: number | null`, `entidadeNome?: string | null`, `legenda`, `fotoUrl?: string | null`, `criadoPorUsuarioId: number`, `criadoPorPerfil: PerfilUsuario`), `EventoCreateDto`, `EventoQueryParams`.
- **HTTP Interceptor (`src/app/core/interceptors/auth.interceptor.ts`)**:
  - Registered in `AppModule` via `HTTP_INTERCEPTORS`.
  - Attaches `Authorization: Bearer <token>` when token exists and request targets `environment.apiUrl`.
  - On `401 Unauthorized` (excluding `/auth/login` and `/auth/register`), clears session and navigates to `['/']`.
- **Services (`src/app/core/services/`)**:
  - `AuthService`: Stores JWT + `Usuario` in `localStorage` (`catdog_auth_v2`). Exposes `login(dto): Observable<AuthResponseDto>`, `register(dto): Observable<AuthResponseDto>`, `refreshMe(): Observable<Usuario>`, `logout()`, `getToken()`, `isAuthenticated()`, `currentUser$`, `currentUserValue`. Zero hardcoded users.
  - `UploadService`: `uploadImage(file: Blob | File, filename?: string): Observable<{ url: string }>` calling `POST /api/uploads`.
  - `PetService`: Exposes `pets$`, `selectedPet$`, `loading$`, `error$`. Methods: `loadPets(busca?): Observable<Animal[]>`, `selectPet(petOrId)`, `addPet(dto): Observable<Animal>`, `updatePet(id, dto): Observable<Animal>`, `deletePet(id): Observable<void>`, `clearState()`. Zero `INITIAL_PETS` or `localStorage` pet store.
  - `EventoService`: Exposes `eventos$`, `tiposEvento$`, `entidades$`, `loading$`, `error$`. Methods: `loadCatalogs(): Observable<{ tiposEvento: TipoEvento[]; entidades: Entidade[] }>`, `loadEventos(params?): Observable<Evento[]>`, `addEvento(dto): Observable<Evento>`, `deleteEvento(id): Observable<void>`, `getTipoEventoById(id)`, `clearState()`. Zero hardcoded catalogs or `INITIAL_EVENTOS`.

### 3.2 Component Wiring & UI States (`gemini-frontend-design`)
- **Format & Visual Discipline**: Preserve the Spec `001` editorial warm-paper (`#FAF8F5`) + botanical teal (`#0E7C86`) design system (`Fraunces` + `Plus Jakarta Sans`), single-line nav, WCAG AA contrast, zero eyebrow kickers, zero nested card cages, and style budgets (`< 2kb` per component).
- **`LoginComponent`**:
  - Segmented toggle for `Tutor(a)` / `Entidade Parceira` + mode switch between **Entrar** and **Criar conta**.
  - **Entrar**: `email`, `senha` (with clear `pt-BR` validation and API error banner).
  - **Criar conta**: `nome`, `email`, `senha` (min 6 chars), plus optional `tipoEntidade`, `endereco`, `telefone` when `Entidade Parceira` is selected.
  - Removes mocked Google login button and removes `DEFAULT_NAMES` pre-fill.
  - Shows loading state on submit button (`Entrando...` / `Criando conta...`).
- **`HomeTutorComponent`**:
  - Calls `petService.loadPets()` and `eventoService.loadCatalogs()` on init.
  - Handles loading state, error banner with retry button, and empty state ("Nenhum pet cadastrado ainda") prompting the "Novo pet" modal.
  - "Novo pet" modal uploads compressed photo via `UploadService.uploadImage()` before calling `petService.addPet()`.
- **`PetComponent`**:
  - Reacts to `selectedPet$` and filter controls (`tipoEventoId`, `busca`), fetching/filtering real events from `EventoService`.
  - Shows loading state, error banner, empty state, and real `DELETE /api/eventos/{id}` confirmation.
  - Gracefully handles pets/events without photos (clean fallback avatar/layout).
- **`EventoComponent`**:
  - Loads pets, `tiposEvento`, and `entidades` from API.
  - Pre-selects partner's `entidadeId` when logged in as `Entidade Parceira`.
  - Uploads compressed photo via `UploadService.uploadImage()` before calling `eventoService.addEvento()`.
  - Displays loading state during submit and `pt-BR` error feedback on failure.
- **`HomeEntidadeComponent`**:
  - Loads partner's recent events (`eventoService.loadEventos({ entidadeId })`) and pets/catalogs from API.
  - Updates recent logs reactively when `<app-evento [embedded]="true">` creates an event, and deletes via real `DELETE /api/eventos/{id}`.
- **`MenuComponent`**:
  - Clears `PetService` and `EventoService` state on logout.

---

## 4. Verification & Test Strategy

- **Backend Tests (`catdog-backend-tests`, xUnit)**:
  - Unit & service tests with in-memory SQLite (`AuthService`, `AnimalService`, `EventoService`, `EntidadeService`, `TipoEventoService`) covering registration, duplicate email `409`, login/invalid password `401`, ownership isolation (`403`), cascade delete, filtering, and seed idempotency.
  - HTTP integration tests via `WebApplicationFactory<Program>` verifying full middleware pipeline (JWT auth, CORS headers, `ProblemDetails`, `POST /api/uploads`, CRUD lifecycle).
  - Run `dotnet build` and `dotnet test --verbosity normal`, plus start API and smoke-test `/api/tipos-evento` and `/api/auth/login`.
- **Frontend Tests (`catdog-frontend`, Jasmine/Karma)**:
  - Update specs for `AuthService`, `AuthInterceptor`, `PetService`, `EventoService`, `UploadService`, `LoginComponent`, `HomeTutorComponent`, `HomeEntidadeComponent`, `PetComponent`, `EventoComponent`, `MenuComponent` using `HttpClientTestingModule` (zero reliance on `localStorage` mocks).
  - Run `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless`.
- **End-to-End Verification**:
  - Start both `catdog-backend` (`http://localhost:5044`) and `catdog-frontend` (`http://localhost:4200`), verify live login, registration, pet creation with photo upload, timeline filtering, event creation, partner workspace, and persistence across reload.
