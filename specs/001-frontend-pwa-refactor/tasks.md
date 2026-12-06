# `001` — Implementation Tasks

- **Spec**: [spec.md](./spec.md)
- **Plan**: [plan.md](./plan.md)

---

## Phase 1 — SDD Spec, PWA Foundation & Core Data/Auth Layer (`architect`)

- [x] **T-1** *(AC-1..AC-6)*: Create SDD specification (`spec.md`, `plan.md`, `tasks.md`) — `specs/001-frontend-pwa-refactor/`
  - **Verify**: Spec covers PWA, UI direction, contracts, and acceptance criteria.
- [x] **T-2** *(AC-1)*: Install dependencies + `@angular/service-worker@^14.0.0` and verify Node 24 compatibility (`npm run build` works natively on Node v24.22.1 without extra flags) — `catdog-frontend/package.json`
  - **Verify**: `npm run build` succeeds cleanly.
- [x] **T-3** *(AC-1)*: Generate multi-resolution + maskable + Apple touch PNG PWA icons from CatDog brand — `catdog-frontend/src/assets/icons/`
  - **Verify**: All 10 PNG icons exist with exact pixel dimensions.
- [x] **T-4** *(AC-1, AC-6)*: Configure `manifest.webmanifest`, `ngsw-config.json`, `angular.json`, `index.html`, and `AppModule` (`ServiceWorkerModule`, `HttpClientModule`, `ReactiveFormsModule`, `LOCALE_ID: 'pt-BR'`) — `catdog-frontend/`
  - **Verify**: `npm run build` emits `ngsw.json`, `ngsw-worker.js`, and `manifest.webmanifest`.
- [x] **T-5** *(AC-2, AC-3, AC-4, AC-5)*: Implement `environments/environment*.ts` (`apiUrl`), `core/models/*`, `AuthService`, `AuthGuard`, `PetService`, `EventoService`, and `PwaService` — `catdog-frontend/src/app/core/`
  - **Verify**: `npm run build` succeeds with zero TypeScript errors.

## Phase 2 — Editorial Design System, Shell & Login (`ui-shell`)

- [x] **T-6** *(AC-6)*: Implement `:root` design tokens, typography scale, PrimeNG/Bootstrap overrides, and shared primitives — `catdog-frontend/src/styles.css`
  - **Verify**: `npm run build` passes style budgets.
- [x] **T-7** *(AC-2, AC-5, AC-6)*: Refactor `MenuComponent` (desktop topbar + mobile PWA bottom nav bar + PWA install/update/offline controls) and `AppComponent` shell — `catdog-frontend/src/app/menu/`, `catdog-frontend/src/app/app.component.*`
  - **Verify**: Single-line desktop nav, mobile bottom bar with safe-area padding, zero placeholder items.
- [x] **T-8** *(AC-2, AC-6)*: Refactor `LoginComponent` with Reactive Forms, segmented `Tutor(a)` / `Entidade Parceira` toggle, and `AuthService` integration — `catdog-frontend/src/app/login/`
  - **Verify**: Responsive on `390x844` and `1280px`; persists session across reload.

## Phase 3 — Pet Management, Timeline & Event Composer (`ui-features`)

- [x] **T-9** *(AC-3, AC-6)*: Refactor `HomeTutorComponent` with reactive pet switcher, inline/modal "Novo pet" creation form (photo preview, species, breed, weight, birth date), and zero inline `onclick` JS — `catdog-frontend/src/app/home/home-tutor/`
  - **Verify**: Adding a pet persists in `localStorage` and updates the pet selector.
- [x] **T-10** *(AC-3, AC-4, AC-6)*: Refactor `PetComponent` chronological timeline with active-pet filtering, category filter pills, photo display, empty states, and delete action — `catdog-frontend/src/app/pet/`
  - **Verify**: Switching pets or categories filters timeline immediately.
- [x] **T-11** *(AC-4, AC-6)*: Refactor `EventoComponent` and `HomeEntidadeComponent` with Reactive Forms, unique accessible `id`/`for` pairs, photo upload + preview, and `EventoService` persistence — `catdog-frontend/src/app/evento/`, `catdog-frontend/src/app/home/home-entidade/`
  - **Verify**: Submitting an event persists and appears at top of pet timeline.

## Phase 4 — Verification & Living Docs Sync (`verifier`)

- [x] **T-12** *(AC-1..AC-7)*: Run `npm run build`, `npm test -- --watch=false`, verify PWA artifacts, and perform desktop (`1280px`) + mobile (`390x844`) visual audit.
- [x] **T-13**: Update `specs/001-frontend-pwa-refactor/spec.md` status to `Verified`, update `specs/README.md`, and sync `specs/000-baseline-architecture.md`.
