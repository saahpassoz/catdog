---
description: Frontend-specific Antigravity agent rules for catdog-frontend (Angular 14 + Bootstrap 5 + PrimeNG), enforcing SDD and gemini-frontend-design anti-AI-slop craft.
---

# `catdog-frontend` — Agent Rules & UI Craft Guide

## 1. Project Structure

Angular 14 SPA (`angular.json`, `package.json`, `tsconfig.json`):
- `src/app/login/` — Authentication screen (`Tutor(a)` and `Entidade Parceira` profiles)
- `src/app/home/home-tutor/` — Tutor home with pet selector and timeline host
- `src/app/home/home-entidade/` — Partner Entity home hosting event creation
- `src/app/pet/` — Pet event timeline (`p-timeline` + `p-card`)
- `src/app/evento/` — New event creation form (pet, date, event type, partner, photo, caption)
- `src/app/menu/` — Top navigation bar (`p-menubar`)
- `src/assets/imagens/` — Brand logo (`logo_alpha_thumb.png`) and pet photos
- `src/environments/` — Environment configuration (`environment.ts`, `environment.prod.ts`)

## 2. Mandatory UI Design Skill — Anti-AI-Slop Enforcement

> **MANDATORY**: Before creating, redesigning, or styling ANY page, component, layout, or visual flow in `catdog-frontend/`, you **MUST** read and follow the **`gemini-frontend-design`** skill (`.agents/skills/gemini-frontend-design/SKILL.md` and its CatDog reference `.agents/skills/gemini-frontend-design/references/catdog-ui-direction.md`).

### Core Anti-AI-Slop Guardrails for CatDog
1. **No generic AI templates**: Never produce purple-gradient SaaS cards, generic 3-column feature grids, floating decorative badges/chips, eyebrow kickers (`ALL CAPS` labels above headings), decorative `01/02` prefixes, or fake `"LIVE"` telemetry dots.
2. **Match opening screen to workspace format**: CatDog is a pet-care utility and life-timeline workspace, NOT a marketing brochure. Logged-in views (`home-tutor`, `home-entidade`, `evento`) must open directly into live pet timelines and controls with zero `100vh` marketing banners.
3. **Typography & token discipline**:
   - Define `:root` CSS custom properties in `src/styles.css` (surface, secondary surface, primary text, muted text with WCAG AA `>= 4.5:1` contrast, one deliberate brand accent, semantic status tokens only where functional).
   - At most **2 font families** and **3 body font-size steps** (use `font-variant-numeric: tabular-nums` for dates/weights/counts).
   - Sentence-case UI labels in natural Brazilian Portuguese (`pt-BR`).
4. **Clean interaction controls**: Prefer connected segmented toggles, native `<select>`, tabs, or direct pet avatar selection over clusters of separate bordered buttons. Never nest bordered cards inside cards.
5. **Visual verification**: After UI changes, inspect rendered desktop and `390x844` mobile layouts to confirm single-line navigation, zero horizontal overflow, clean spacing, and contrast.

## 3. Angular & SDD Engineering Standards

- **SDD First**: Implement UI improvements from an approved spec in `../specs/<NNN>-<slug>/` (activate `sdd-workflow`).
- **Typed API Services**: Introduce `HttpClientModule` and dedicated `src/app/core/services/` + `src/app/core/models/` aligned with backend DTOs (`catdog-fullstack-contract` skill). Configure `apiUrl` in `src/environments/environment.ts` and `environment.prod.ts`.
- **No inline DOM hacks**: Replace `onclick="document.getElementsByClassName(...)"` with Angular property/event bindings (`[class.active]`, `(click)`).
- **Reactive Forms & Accessibility**: Use Angular `ReactiveFormsModule` for forms (`login`, `evento`, pet registration), unique element `id`s paired with `<label for="...">`, proper `<button type="button|submit">` (never `<a>` styled as submit buttons), semantic landmarks (`<header>`, `<nav>`, `<main>`), and `lang="pt-BR"` in `src/index.html`.
- **Routing & Auth State**: Replace route matrix-param login state (`{perfil, nome}`) with an `AuthService` and `RouteGuard` (`CanActivate`).
- **Respect Angular Style Budgets**: Keep per-component CSS lean (configured warning `2kb`, error `4kb` in `angular.json`) by placing shared design tokens and layout primitives in `src/styles.css`.
- **CSS Transitions**: Specify explicit properties (`transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;`), never `transition: all`, and honor `@media (prefers-reduced-motion: reduce)`.

## 4. Verification Commands

Run inside `catdog-frontend/`:
```powershell
npm run build
npm test -- --watch=false
```
