# `003` — Technical Plan: Docker Containerization & Production Publishing

## 1. Architecture Decisions

- **Single-Container Unified Deployment**: Mirrors the reference model where ASP.NET Core serves both `/api/*` REST endpoints, `/uploads/*` static media, and the Angular 14 PWA from `./wwwroot`. Because `catdog-frontend/src/environments/environment.prod.ts` already sets `apiUrl: '/api'`, frontend and backend share the exact same origin with zero CORS friction in production.
- **Persistence Strategy**:
  - `/app/data`: Stores `catdog.db` (`Database__Provider=Sqlite`, `ConnectionStrings__Sqlite=Data Source=/app/data/catdog.db`), backed by named volume `catdog_data`.
  - `/app/wwwroot/uploads`: Stores images uploaded via `POST /api/uploads`, backed by named volume `catdog_uploads`.
- **Reverse Proxy Readiness**: Enable `ForwardedHeadersMiddleware` (`X-Forwarded-For`, `X-Forwarded-Proto`) so `UploadsController` builds accurate external `https://` URLs behind reverse proxies (Nginx, Traefik, Caddy, Cloud Run, Render).

## 2. File Changes

### Workspace Root
- `Dockerfile`: 3-stage build (`node:22-alpine` -> `mcr.microsoft.com/dotnet/sdk:10.0` -> `mcr.microsoft.com/dotnet/aspnet:10.0`).
- `.dockerignore`: Excludes `.git`, `node_modules`, `dist`, `bin`, `obj`, `*.db*`, `wwwroot/uploads`, `catdog-backend-tests`, `specs`, `*.md`.
- `docker-compose.yml`: Defines `catdog-app` service + `catdog_data` and `catdog_uploads` volumes.

### Backend (`catdog-backend/catdog-backend-api/Program.cs`)
- Add `ForwardedHeadersOptions` configuration and `app.UseForwardedHeaders()`.
- Ensure parent directory of the SQLite database file is created before `DbInitializer.InitializeAsync(...)`.
- Guard `app.UseHttpsRedirection()` so HTTP-only containers (`ASPNETCORE_URLS=http://+:8080`) do not log spurious HTTPS redirect warnings unless HTTPS is configured.
- Add `app.UseDefaultFiles()` before `app.UseStaticFiles()`.
- Map `GET /health` returning `{ status = "healthy" }`.
- Conditionally map `app.MapFallbackToFile("index.html")` when `wwwroot/index.html` exists; otherwise redirect `^$` to `swagger` in Development.

### Backend Tests (`catdog-backend/catdog-backend-tests/ApiIntegrationTests.cs`)
- Add integration test verifying `GET /health` returns `200 OK`.

## 3. Verification Strategy

1. Run `dotnet build` and `dotnet test --verbosity normal` in `catdog-backend/`.
2. Run `npm run build -- --configuration production` in `catdog-frontend/` and confirm `dist/catdog-frontend/index.html` is produced.
3. Verify `Dockerfile`, `.dockerignore`, and `docker-compose.yml` paths against actual workspace paths.
