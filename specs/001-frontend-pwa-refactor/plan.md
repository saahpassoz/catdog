# `001` — Technical Plan & Contracts

- **Spec**: [spec.md](./spec.md)
- **Status**: Approved

---

## 1. Architecture Decisions

1. **Angular 14 + `@angular/service-worker` (NGSW)**: Use the official Angular Service Worker for deterministic app-shell precaching (`prefetch`), lazy caching of images/Google Fonts, and freshness-first caching for `/api/**` routes.
2. **Node 24 Compatibility**: Angular 14's Webpack 5 build uses MD4 hashing blocked by OpenSSL 3 in Node 18+/24. Package scripts (`start`, `build`, `watch`, `test`) will invoke Angular CLI with `NODE_OPTIONS=--openssl-legacy-provider` (via cross-platform Node wrapper or `cross-env`/Node CLI flag) so `npm run build` and `npm test` work out of the box on Windows PowerShell and Linux/macOS without manual env setup.
3. **Offline-First Reactive State (`BehaviorSubject` + `localStorage` + `HttpClient` hooks)**: Because `catdog-backend` currently has unimplemented DI stubs, frontend services (`AuthService`, `PetService`, `EventoService`) operate offline-first with `localStorage` persistence and curated initial seed data (using existing `assets/imagens/` photos), while exposing typed `HttpClient` sync methods targeting `environment.apiUrl` (`camelCase` DTOs aligned with `catdog-fullstack-contract`).
4. **Shared Design System in `src/styles.css`**: Keep component stylesheets well under the `2kb` warning / `4kb` error Angular budget by centralizing `:root` color/typography/spacing tokens, editorial button/input/card primitives, and PrimeNG/Bootstrap overrides in `src/styles.css`.

---

## 2. Backend Design (`catdog-backend`)

*Out of scope for Spec `001`.* Frontend models and `HttpClient` sync hooks are designed to match the planned REST contracts below so fullstack integration requires zero model refactoring:

| Method | Route | Auth | Request DTO | Response DTO / Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/animal` | Bearer | — | `200 OK` `Animal[]` |
| `POST` | `/api/animal` | Bearer | `AnimalCreateDto` | `201 Created` `Animal` |
| `DELETE` | `/api/animal/{id}` | Bearer | — | `204 No Content` |
| `GET` | `/api/evento?animalId={id}` | Bearer | — | `200 OK` `Evento[]` |
| `POST` | `/api/evento` | Bearer | `EventoCreateDto` | `201 Created` `Evento` |
| `DELETE` | `/api/evento/{id}` | Bearer | — | `204 No Content` |
| `GET` | `/api/tipoevento` | Public | — | `200 OK` `TipoEvento[]` |
| `GET` | `/api/entidade` | Public | — | `200 OK` `Entidade[]` |

---

## 3. Frontend Design (`catdog-frontend`)

### 3.1 Routes, State & Services

- **Routes (`src/app/app-routing.module.ts`)**:
  - `''` -> `LoginComponent` (public; redirects authenticated users to their home)
  - `'app-home-tutor'` -> `HomeTutorComponent` (`canActivate: [AuthGuard]`)
  - `'app-home-entidade'` -> `HomeEntidadeComponent` (`canActivate: [AuthGuard]`)
  - `'app-evento'` -> `EventoComponent` (`canActivate: [AuthGuard]`)
  - `'app-pet'` -> `PetComponent` (`canActivate: [AuthGuard]`)
  - `'**'` -> redirect to `''`

- **Core Models (`src/app/core/models/`)**:
  - `usuario.model.ts`: `PerfilUsuario` (`'Tutor(a)' | 'Entidade Parceira'`), `Usuario` (`id`, `nome`, `email`, `perfil`, `cpfCnpj?`, `avatarUrl?`)
  - `animal.model.ts`: `Especie` (`'Cão' | 'Gato' | 'Outro'`), `Animal` (`id`, `nome`, `especie`, `raca`, `peso`, `dataNascimento`, `fotoUrl`, `usuarioId`), `AnimalCreateDto`
  - `evento.model.ts`: `TipoEvento` (`id`, `nome`, `icone`, `cor`, `corFundo`), `Entidade` (`id`, `nome`, `tipo`, `endereco?`, `telefone?`), `Evento` (`id`, `dataEvento`, `animalId`, `animalNome`, `tipoEventoId`, `tipoEventoNome`, `entidadeId?`, `entidadeNome?`, `legenda`, `fotoUrl?`, `criadoPorPerfil`), `EventoCreateDto`
  - `index.ts`: Barrel re-exporting all models.

- **Core Services & Guard (`src/app/core/`)**:
  - `services/auth.service.ts`: `currentUser$: Observable<Usuario | null>`, `currentUserValue`, `login(perfil, nome, email?)`, `logout()`, `isAuthenticated()` (persisted in `localStorage` under `catdog_session_v1`).
  - `guards/auth.guard.ts`: `CanActivate` checking `authService.isAuthenticated()`, redirecting to `['/']`.
  - `services/pet.service.ts`: `pets$: Observable<Animal[]>`, `selectedPet$: Observable<Animal | null>`, `getPetsSnapshot()`, `getSelectedPetSnapshot()`, `selectPet(petOrId)`, `addPet(dto: AnimalCreateDto)`, `deletePet(id: string)`, `syncFromApi()`. Seeded with `Bento` (`cachorro.jpg`) and `Lolita` (`gato.jpg`) when storage (`catdog_pets_v1`) is empty.
  - `services/evento.service.ts`: `eventos$: Observable<Evento[]>`, `tiposEvento: TipoEvento[]` (10 canonical CatDog categories with semantic color/background/icon metadata), `entidadesParceiras: Entidade[]`, `getEventosByAnimal(animalId)`, `addEvento(dto: EventoCreateDto)`, `deleteEvento(id: string)`, `getTipoEventoById(id)`, `syncFromApi()`. Seeded with curated initial events linked to Bento and Lolita when storage (`catdog_eventos_v1`) is empty.
  - `services/pwa.service.ts`: Wraps `SwUpdate` (`updateAvailable$`, `activateUpdate()`, `checkForUpdate()`), `beforeinstallprompt` capture (`canInstall$`, `promptInstall()`), iOS standalone detection (`isIos`, `isStandalone`, `showIosInstallHint$`), and reactive connectivity (`isOnline$`).

- **PWA Assets & Config**:
  - `src/manifest.webmanifest`: `name: "CatDog — Cuidados & Linha do Tempo Pet"`, `short_name: "CatDog"`, `lang: "pt-BR"`, `display: "standalone"`, `theme_color: "#0E7C86"`, `background_color: "#FAF8F5"`, `shortcuts` (*Novo evento* -> `/app-evento`, *Meus pets* -> `/app-home-tutor`), full icon set.
  - `src/assets/icons/`: `icon-{72,96,128,144,152,192,384,512}x*.png`, `maskable-512x512.png`, `apple-touch-icon.png`.
  - `ngsw-config.json`: `app` (prefetch), `assets` (lazy + Google Fonts), `api-freshness` (`/api/**`, `freshness`, `maxSize: 50`, `maxAge: 1d`).

### 3.2 UI / Visual Direction (`gemini-frontend-design`)

- **Format**: Focused pet-care utility and chronological timeline workspace. Logged-in views open directly into the pet switcher, timeline, or event composer — zero `100vh` marketing banners.
- **Visual Direction & `:root` Tokens (`src/styles.css`)**:
  - Grounded in the CatDog brand logo (`logo_alpha_thumb.png`: deep warm charcoal ink + botanical turquoise/teal) on warm gallery paper so pet photography stands out naturally:
    - `--surface-canvas: #FAF8F5`
    - `--surface-subtle: #F2EFE9`
    - `--surface-elevated: #FFFFFF`
    - `--border-subtle: #E6E1D8`
    - `--border-strong: #CFC8BC`
    - `--text-primary: #231E22`
    - `--text-secondary: #4F474C`
    - `--text-muted: #6B6268` (WCAG AA `>= 5.2:1` on canvas/white)
    - `--accent-primary: #0E7C86` (deep botanical teal, `>= 4.9:1` with white text)
    - `--accent-primary-hover: #0A626A`
    - `--accent-primary-soft: #E4F5F7`
    - `--accent-brand-bright: #3AC7D8` (logo turquoise for non-text accents)
- **Typography**:
  - 2 Google Fonts in `src/index.html`: `'Fraunces'` (headings/editorial titles) + `'Plus Jakarta Sans'` (body/UI with `font-variant-numeric: tabular-nums` for dates and weights).
  - 3-size body scale: `--text-heading: 1.5rem`, `--text-body: 0.9375rem`, `--text-sm: 0.8125rem`.
- **Navigation Shell**:
  - Desktop (`>= 768px`): Single-line sticky topbar with CatDog logo, primary nav links, PWA install/offline status pill (functional only), and user/logout control.
  - Mobile (`< 768px`): Clean top header + fixed PWA bottom navigation bar respecting `env(safe-area-inset-bottom)`.
- **Anti-AI-Slop Checks**:
  - Zero `ALL CAPS` eyebrow kickers above headings, zero decorative `01/02` prefixes, zero purple gradients, zero nested bordered card cages, zero placeholder `Undo`/`Redo` menu items, natural `pt-BR` sentence-case microcopy.

---

## 4. Verification & Test Strategy

- **Build & PWA Artifact Check**: `npm run build` produces `dist/catdog-frontend/ngsw.json`, `ngsw-worker.js`, `manifest.webmanifest`, and all icons with zero style-budget or TypeScript errors.
- **Unit Tests (Jasmine/Karma)**: `npm test -- --watch=false` covering `AuthService`, `AuthGuard`, `PetService`, `EventoService`, `PwaService`, and updated component specs.
- **Visual & Responsive Verification**: Inspect rendered app on desktop (`1280x800`) and mobile (`390x844`) viewports: verify login, pet switcher, "Novo pet" flow, filtered timeline, category filter, event composer with photo preview, partner home, mobile bottom nav, and offline banner.
