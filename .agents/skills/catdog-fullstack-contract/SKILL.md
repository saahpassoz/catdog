---
name: catdog-fullstack-contract
description: >-
  Keeps REST API contracts, DTOs, and domain terminology synchronized between
  catdog-backend (.NET 6 Web API) and catdog-frontend (Angular 14 TypeScript
  models and HttpClient services). Use whenever adding or modifying API
  endpoints, DTOs, domain entities, or frontend API integration.
---

# CatDog Fullstack Contract Alignment

Use this procedure whenever an SDD spec touches both `catdog-backend` and `catdog-frontend`.

## 1. Contract-First Checklist

Before writing controller or Angular service code, define the contract in `specs/<NNN>-<slug>/plan.md`:
- **Base route**: `/api/<resource>` (lowercase kebab-case or consistent REST resource path).
- **JSON casing**: ASP.NET Core default `camelCase` JSON serialization (`dataEvento`, `tipoEventoId`, `animalId`, `entidadeId`, `legenda`, `fotoUrl`). Match these exact property names in TypeScript interfaces.
- **Dates**: ISO 8601 UTC strings (`YYYY-MM-DDTHH:mm:ssZ`) over JSON; format for `pt-BR` display in Angular pipes (`DatePipe`) rather than storing formatted date strings in the database.
- **Numeric fields**: Send numeric types (`number` / `decimal`) for quantities like `peso` (kg), never strings.
- **Error shape**: Use ASP.NET Core `ProblemDetails` (`application/problem+json`) with standard HTTP status codes (`400`, `401`, `403`, `404`, `409`).

## 2. Backend Alignment (`catdog-backend`)

1. Define Request and Response DTOs in `catdog-backend-domain` or `catdog-backend-api/Dtos/` — never serialize EF Core entity graphs directly.
2. Add `[ProducesResponseType]` attributes on controller actions so Swashbuckle/Swagger documents exact status codes and schemas.
3. Ensure CORS in `Program.cs` allows the configured Angular dev origin (e.g., `http://localhost:4200`).
4. Verify with `dotnet build` and `dotnet test`.

## 3. Frontend Alignment (`catdog-frontend`)

1. Configure `apiUrl` in `src/environments/environment.ts` and `src/environments/environment.prod.ts`.
2. Define matching TypeScript interfaces under `src/app/core/models/<resource>.model.ts`.
3. Implement typed `HttpClient` services under `src/app/core/services/<resource>.service.ts` returning `Observable<T>`.
4. Handle loading, empty, and error states gracefully in components (localized `pt-BR` messages).
5. Verify with `npm run build` and `npm test -- --watch=false`.
