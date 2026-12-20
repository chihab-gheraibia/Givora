# Decision log

## Work 1

- Removed legacy positioning (`Projet Khayr`, Algeria/mosque framing) and legacy artifacts (`modele & uml`, `E_data base`, static HTML prototype).
- Renamed product to **Givora** with global, secular, SaaS-ready positioning.
- Chose Next.js 16 + React 19 + TypeScript + Tailwind v4 + Framer Motion + Lucide.
- Deliberately no database in Work 1; data model planned for Work 6.
- Checkout follows research-backed rules: full fee math, no preselected tip, guest giving, separate marketing consent, explicit recipient identity and refund copy.
- Theme: “Aurora of Giving” — midnight + aurora gradients + editorial serif accents.

## Work 2

- Repository renamed to `chihab-gheraibia/Givora`; local `origin` updated and old URL removed from docs.
- User requirement: every nav/footer item must open a **whole page**, not a homepage anchor. Implemented 20 statically generated full pages via `app/[slug]/page.tsx` and `lib/site-pages.ts`.
- Header and footer moved into the root layout so every page shares the same shell, skip link and semantic `<main id="main-content">`.
- Design system v2: CSS tokens for dark/light themes, persisted theme toggle, 44px+ tap targets, visible focus rings, reduced-motion rules.
- Accessibility: `aria-current` on active navigation, `aria-expanded`/`aria-controls` on mobile menu, labelled form fields, native `<details>` FAQ, `role="status"` confirmation, custom 404.
- Legal/trust copy is explicit draft v0.2 with honest “in build” notes; no claims that payments or databases already exist.
- Automated axe/Lighthouse gate remains planned for Work 21; this work did manual semantic and keyboard-oriented checks plus `npm run build` and `npm run lint`.
