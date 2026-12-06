# `001` — CatDog Frontend PWA Refactor & Editorial Redesign

- **Status**: Verified
- **Owner**: Architect / Frontend Swarm
- **Scope**: `catdog-frontend`
- **Created**: 2026-12-05

---

## 1. Problem Statement & Goal

Currently, `catdog-frontend` is an early Angular 14 prototype with significant functional, architectural, and UX gaps:
- **No PWA capability**: Lacks `manifest.webmanifest`, multi-resolution/maskable app icons, Service Worker caching (`@angular/service-worker`), install prompt handling, update notifications, and offline resilience.
- **No real state or persistence**: Login passes fake credentials via route matrix params (`{perfil, nome}`), there are no route guards, pets and events are hardcoded in components, "Novo Pet" is non-functional, pet switching does not filter the timeline, and saving an event discards data.
- **Uncoordinated & broken UI**: Uses `col-3` on login (unusable on mobile), inline vanilla JS `onclick` DOM manipulation in `home-tutor`, duplicate HTML `id`s in `evento`, placeholder `Undo`/`Redo` menu items, and unstyled default Bootstrap/PrimeNG surfaces.
- **Node 24 build compatibility**: Angular 14 CLI requires explicit OpenSSL legacy provider configuration on modern Node runtimes.

**Goal**: Transform `catdog-frontend` into an installable, offline-first **Progressive Web App (PWA)** with a cohesive, bespoke editorial pet-care interface (`pt-BR`) guided by `gemini-frontend-design`, backed by reactive offline-first services (`localStorage` persistence + API-ready `HttpClient` hooks) and route guards.

---

## 2. Target Personas

- [x] `Tutor(a)` (Pet Owner): Manages registered pets, adds new pets, switches between pets to inspect chronological care timelines, filters events by category, and logs new events with photos and notes — online or offline.
- [x] `Entidade Parceira` (Veterinary Clinic / Pet Shop / Partner): Authenticates as a partner business and logs service/care events onto a pet's timeline with category, partner attribution, photo, and notes.
- [x] `System / Developer`: Requires reproducible builds (`npm run build`, `npm test -- --watch=false`), production Service Worker artifacts (`ngsw.json`, `ngsw-worker.js`), typed models aligned with backend contracts, and clean Angular style budgets.

---

## 3. Functional Requirements

- **FR-1 (PWA Installability & App Shell)**: Provide a complete `manifest.webmanifest` (`pt-BR`, `display: "standalone"`, `theme_color`, `background_color`, shortcuts for *Novo evento* and *Meus pets*), multi-resolution PNG icons (`72`, `96`, `128`, `144`, `152`, `192`, `384`, `512`, `maskable-512x512`, `apple-touch-icon`), and Angular Service Worker (`ngsw-config.json`) caching the app shell, assets, fonts, and `/api/**` freshness group.
- **FR-2 (PWA Lifecycle UX)**: Detect and surface install availability (`beforeinstallprompt` + iOS standalone guidance), Service Worker updates (`SwUpdate` with one-click reload), and live connectivity status (`online`/`offline` indicator banner).
- **FR-3 (Session Auth & Route Protection)**: Implement `AuthService` with `localStorage`-persisted session (`Usuario` with `PerfilUsuario`: `'Tutor(a)' | 'Entidade Parceira'`), `currentUser$` observable, `login()`, `logout()`, `isAuthenticated()`, and `AuthGuard` protecting authenticated routes (`/app-home-tutor`, `/app-home-entidade`, `/app-evento`, `/app-pet`).
- **FR-4 (Pet Management & Filtered Timeline)**: Implement `PetService` (`pets$`, `selectedPet$`, `addPet()`, `selectPet()`, `deletePet()`) persisted in `localStorage` with initial seed pets (`Bento` and `Lolita`). Tutors can switch active pets (filtering the timeline reactively) and create a new pet ("Novo pet") with name, species (`Cão`, `Gato`, `Outro`), breed, weight (kg), birth date, and photo upload/preview.
- **FR-5 (Event Composer, Category Filtering & Management)**: Implement `EventoService` (`eventos$`, `getEventosByAnimal()`, `addEvento()`, `deleteEvento()`, `tiposEvento`, `entidadesParceiras`) persisted in `localStorage` with seed events. Both `Tutor(a)` and `Entidade Parceira` can log events (pet, date/time, event type, optional partner entity, caption/notes, photo upload with live preview) and filter timeline entries by event category.
- **FR-6 (Responsive Editorial UI & Navigation Shell)**: Redesign all views (`login`, `menu`, `home-tutor`, `home-entidade`, `pet`, `evento`) following `gemini-frontend-design`:
  - Desktop single-line top bar + mobile PWA fixed bottom navigation bar (`safe-area-inset-bottom`).
  - Zero inline DOM `onclick` hacks, zero placeholder `Undo`/`Redo` menu items, zero duplicate form IDs, and Reactive Forms with accessible `<label for>` associations.

---

## 4. Non-Functional Requirements

- **Security / Auth**: Route guard blocks unauthenticated access to protected routes and redirects to `/`; no secrets or OAuth credentials hardcoded in `environment*.ts`.
- **Accessibility / Localization (`pt-BR`)**: `<html lang="pt-BR">`, semantic landmarks (`<header>`, `<nav>`, `<main>`), WCAG AA text contrast (`>= 4.5:1`), keyboard-focusable buttons/controls, `<noscript>` fallback in `pt-BR`, and `@media (prefers-reduced-motion: reduce)` support.
- **Performance / Responsiveness**: Zero horizontal overflow on `390x844` mobile and `>= 1280px` desktop; adhere to Angular style budgets (`2kb` warning / `4kb` error per component stylesheet) via shared `:root` tokens and primitives in `src/styles.css`.
- **Offline-First Resilience**: App shell loads offline via NGSW; pets, events, and session persist across browser/PWA restarts via `localStorage`, with non-blocking `HttpClient` sync hooks ready for `catdog-backend`.

---

## 5. Out of Scope

- Changes to `catdog-backend` (.NET 6 API, EF Core migrations, SQL Server schema) — handled in a separate backend spec.
- Real Google OAuth 2.0 server-side token exchange (frontend will provide a clean local session flow + API-ready hook until backend OAuth is fixed).
- Upgrading Angular from v14 to v17+.

---

## 6. Acceptance Criteria

- **AC-1**: Running `npm run build` inside `catdog-frontend/` succeeds with zero errors and emits `dist/catdog-frontend/manifest.webmanifest`, `ngsw.json`, `ngsw-worker.js`, and all required PNG icons in `assets/icons/`.
- **AC-2**: Unauthenticated navigation to `/app-home-tutor`, `/app-home-entidade`, `/app-evento`, or `/app-pet` redirects to `/` (`LoginComponent`); logging in as `Tutor(a)` or `Entidade Parceira` persists across full page reloads.
- **AC-3**: Selecting `Bento` or `Lolita` on Tutor Home filters the timeline to that pet's events; creating a new pet via "Novo pet" persists it in `localStorage` and makes it immediately selectable.
- **AC-4**: Submitting a new event (with category, date, caption, and optional partner/photo) appends it to the pet's timeline, persists it in `localStorage`, and supports filtering by `TipoEvento`.
- **AC-5**: Offline status banner appears when `navigator.onLine` is `false`; PWA install/update hooks are exposed through `PwaService` and surfaced in the shell when triggered.
- **AC-6**: Desktop (`>= 1280px`) and mobile (`390x844`) views render with single-line desktop nav, mobile bottom bar, zero horizontal overflow, WCAG AA contrast, and zero AI-slop patterns.
- **AC-7**: `npm test -- --watch=false` passes cleanly.
