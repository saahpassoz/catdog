# CatDog UI Direction — Applying `gemini-frontend-design`

This reference adapts the `gemini-frontend-design` skill specifically to the **CatDog** pet care and life-timeline application (`catdog-frontend`, Angular 14 + Bootstrap 5 + PrimeNG).

## 1. Format & Opening Screen

- **CatDog is a pet-care utility and chronological timeline workspace**, NOT a SaaS marketing landing page.
- **Logged-in views (`home-tutor`, `home-entidade`, `evento`)**: Open directly into the pet selector, live chronological timeline, or event composer. Zero `100vh` marketing hero banners, zero bottom KPI/spec strips.
- **Login view (`login`)**: Clean, focused, responsive split or centered editorial workspace with the CatDog wordmark/logo, concise `pt-BR` benefit line (`<= 20` words), segmented profile toggle (`Tutor(a)` / `Entidade Parceira`) instead of an awkward dropdown when appropriate, and clear primary CTA + Google Sign-In. Never trap login in a desktop-only `col-3`.

## 2. Visual Direction & Color Tokens (`src/styles.css`)

Avoid both generic purple-neon SaaS gradients and washed-out default Bootstrap/PrimeNG gray. Ground the palette in clean editorial pet-care photography:
- **Canvas & Surfaces**: Crisp warm gallery paper or clean architectural alabaster (`--surface-canvas`, `--surface-subtle`, `--surface-elevated`) so pet photos stand out with natural fidelity.
- **Ink & Contrast**: Deep charcoal/forest-ink primary text (`--text-primary`) and muted slate secondary text (`--text-muted`), strictly meeting WCAG AA (`>= 4.5:1`).
- **Deliberate Accent**: One confident brand accent (`--accent-primary`, e.g., deep botanical forest green or warm cobalt/amber derived from the CatDog brand) used sparingly for the active pet state, primary CTA, and timeline indicator.
- **Semantic Category Indicators**: Use restrained semantic tints only for genuine functional event types (`Saúde`, `Estética`, `Creche`, `Hotel`, etc.) — never as decorative rainbow chip clusters.

## 3. Typography & Copy Hygiene (`pt-BR`)

- **At most 2 font families** loaded cleanly in `src/index.html` (e.g., an expressive geometric/humanist sans for headings & brand paired with a crisp readable sans for body, or a single versatile sans across weights).
- **3-size body scale** (`--text-heading`, `--text-body`, `--text-sm`) with `font-variant-numeric: tabular-nums` for dates (`15/10/2020 10:30`), weights, and ages.
- **Natural `pt-BR` microcopy**: Sentence case for labels and headings (`Novo evento`, `Data do evento`, `Tipo de evento`). Zero filler jargon, zero `ALL CAPS` eyebrow kickers above headings, zero decorative `01`/`02` prefixes, zero placeholder menu items (`Undo`, `Redo`).

## 4. Angular + PrimeNG + Bootstrap Integration Discipline

- **Define `:root` tokens and shared layout primitives in `src/styles.css`** so individual component CSS files stay well under `angular.json`'s `2kb` warning / `4kb` error budget.
- **Tame PrimeNG & Bootstrap defaults**: Override PrimeNG's default heavy card borders and Bootstrap's stock blue buttons using `:root` variables and clean spacing/1px dividers — never nest bordered PrimeNG cards inside Bootstrap cards.
- **No inline DOM scripts**: Use Angular bindings (`[class.is-active]`, `(click)`) and Reactive Forms (`formControlName`) with unique `id`/`for` pairs.
- **Explicit transitions**: Animate only `transform`, `opacity`, or `border-color`/`background-color` (`160ms-220ms cubic-bezier(0.22, 1, 0.36, 1)`), never `transition: all`, and respect `@media (prefers-reduced-motion: reduce)`.

## 5. Pre-Delivery Visual Check

Before marking any UI task complete:
1. Run `npm run build` and verify zero Angular style-budget or template errors.
2. Inspect desktop (`>= 1280px`) and mobile (`390x844`) views: single-line desktop nav, responsive pet switcher, legible timeline cards, zero horizontal overflow, and complete adherence to the `gemini-frontend-design` Section 5 checklist.
