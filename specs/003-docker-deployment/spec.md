# `003` — Docker Containerization & Production Publishing

- **Status**: Verified
- **Scope**: Workspace Root (`Dockerfile`, `.dockerignore`, `docker-compose.yml`) + `catdog-backend` (`Program.cs`)
- **Date**: 2026-12-05

---

## 1. Problem Statement & Goal

The CatDog fullstack platform (`catdog-frontend` Angular 14 PWA + `catdog-backend` .NET 10 Web API) currently runs only as two separate local dev servers (`ng serve` + `dotnet run`). To publish the application consistently in containerized environments (Docker, Docker Compose, Cloud Run, Render, Railway, VPS), we need a unified multi-stage Docker build modeled after the reference `Dockerfile`, `.dockerignore`, and `docker-compose.yml`—serving the Angular production bundle directly from ASP.NET Core `wwwroot` with persistent storage for SQLite and uploaded images.

## 2. Target Personas

- **Developer / Operator**: Builds and publishes CatDog with a single `docker compose up -d --build` or `docker build` command.
- **Tutor(a) & Entidade Parceira**: Accesses the published CatDog PWA and REST API seamlessly from the same origin (`http://<host>:8080`), including deep-link refreshes on Angular routes.

## 3. Functional Requirements

- **FR-1**: Provide a multi-stage `Dockerfile` at the workspace root that:
  1. Builds `catdog-frontend` (`npm install` + `npm run build -- --configuration production`) on `node:22-alpine`.
  2. Restores and publishes `catdog-backend/catdog-backend-api` (`Release`) on `mcr.microsoft.com/dotnet/sdk:10.0`.
  3. Produces a runtime image on `mcr.microsoft.com/dotnet/aspnet:10.0` containing the published API, the Angular `dist/catdog-frontend` bundle in `./wwwroot`, and persistent mount points `/app/data` (SQLite) and `/app/wwwroot/uploads` (uploaded photos), exposing port `8080`.
- **FR-2**: Provide a root `.dockerignore` excluding VCS, IDE folders, `node_modules`, build outputs (`dist`, `bin`, `obj`), local SQLite databases (`*.db*`), test projects, uploaded dev files, and docs.
- **FR-3**: Provide a root `docker-compose.yml` defining the `catdog-app` service with port `8080:8080`, `ASPNETCORE_ENVIRONMENT=Production`, SQLite persistence in `/app/data/catdog.db`, uploads persistence in `/app/wwwroot/uploads`, configurable `Jwt__Key` via environment variable, and `restart: unless-stopped`.
- **FR-4**: Update `catdog-backend-api/Program.cs` so the backend properly hosts the Angular SPA in production (`UseDefaultFiles`, `UseStaticFiles`, `MapFallbackToFile("index.html")` when `wwwroot/index.html` exists, reverse-proxy `ForwardedHeaders`, automatic SQLite directory creation, conditional HTTPS redirection, and `/health` endpoint) while preserving Swagger redirect in Development when no SPA bundle is present.

## 4. Non-Functional Requirements

- **Security**: No hardcoded production secrets or OAuth credentials committed; `Jwt__Key` supports environment override (`CATDOG_JWT_KEY`).
- **Persistence**: SQLite database and user-uploaded images survive container restarts and recreations via named Docker volumes.
- **Compatibility**: Existing 12 xUnit backend tests and 47 Karma/Jasmine frontend tests continue to pass without regression.

## 5. Out of Scope

- Cloud provider-specific IaC (Terraform, Kubernetes manifests, GitHub Actions CI/CD workflows).
- External SQL Server container provisioning (SQLite in `/app/data` is the default zero-dependency production database; SQL Server remains configurable via `Database__Provider=SqlServer`).

## 6. Acceptance Criteria

- **AC-1**: `Dockerfile`, `.dockerignore`, and `docker-compose.yml` exist at the workspace root and accurately match CatDog's `.NET 10` + Angular 14 paths and output directories (`dist/catdog-frontend`, `catdog-backend-api.dll`).
- **AC-2**: `Program.cs` serves `index.html` on `/` and SPA fallback routes when `wwwroot/index.html` exists, serves `/health` returning `200 OK`, and preserves Development Swagger redirect when `wwwroot/index.html` is absent.
- **AC-3**: `dotnet build`, `dotnet test` (including `/health` check), and `npm run build -- --configuration production` all succeed with zero errors.
