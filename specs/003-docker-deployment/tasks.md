# `003` — Tasks: Docker Containerization & Production Publishing

- [x] **T-1** *(AC-1)*: Author SDD specification (`spec.md`, `plan.md`, `tasks.md`) in `specs/003-docker-deployment/`.
- [x] **T-2** *(AC-1)*: Create workspace root `Dockerfile`, `.dockerignore`, and `docker-compose.yml` modeled on the reference files and tailored to CatDog.
- [x] **T-3** *(AC-2)*: Update `catdog-backend/catdog-backend-api/Program.cs` for SPA hosting (`UseDefaultFiles`, `MapFallbackToFile`), `ForwardedHeaders`, SQLite directory creation, and `/health` endpoint.
- [x] **T-4** *(AC-2, AC-3)*: Add `/health` integration test in `catdog-backend/catdog-backend-tests/ApiIntegrationTests.cs` and run `dotnet build`, `dotnet test`, and `npm run build -- --configuration production`.
- [x] **T-5** *(AC-1..3)*: Sync `specs/003-docker-deployment/spec.md` (`Verified`), `specs/README.md`, and `specs/000-baseline-architecture.md`.
