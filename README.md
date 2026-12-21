# Givora — Give better. Together.

> The global giving platform. Transparent, borderless, human.

Givora is a modern international donation platform built as a **white-label SaaS product**: donors get a calm, trustworthy giving experience; organisations get verification, payouts and impact reporting under their own brand. No religious framing, no country-specific positioning, no legacy UML/SQL artifacts.

**Repository:** https://github.com/chihab-gheraibia/Givora  
**Current milestone:** Work 9 of 30

---

## Why Givora? (marketing thinking)

- Short, pronounceable in most languages, works as a verb ("givora a cause"), and has no heavy cultural baggage.
- Brand promise: **radical transparency without the guilt trip**.
- Voice: calm, confident, warm. Never guilt-driven, never religious, never localised to one region.
- Tagline: **Give better. Together.**

## Theme & design direction — “Aurora of Giving”

- Deep midnight canvas (`#070B14`) with aurora gradients: mint `#6FF2C2`, violet `#A78BFA`, coral `#FF8A6B`, gold `#FFD166`.
- Editorial serif italics (Instrument Serif) against geometric sans (Manrope) for a premium, modern feel.
- Glass surfaces, fine grain, orbital motion, generous whitespace, 44px+ tap targets.
- Light “paper” sections for trust/ledger content; dark sections for emotion and discovery.
- Accessibility: visible focus rings, semantic landmarks, reduced-motion support, no colour-only states.

## Architecture decisions (senior full-stack view)

| Layer | Work 1 choice | Why |
| --- | --- | --- |
| Language | TypeScript everywhere | One type system across app, API, jobs and tests. |
| Web | Next.js 16 App Router + React 19 | SSR/SEO for public campaigns, server actions, edge-ready. |
| Styling | Tailwind CSS v4 + CSS design tokens | Fast, consistent, themeable for white-label clients. |
| Motion | Framer Motion | Subtle, accessible animation with reduced-motion support. |
| Icons | Lucide React | Clean, consistent, lightweight. |
| Package manager | npm (available on this machine) | Zero setup friction; pnpm can be adopted later. |
| Data layer | PostgreSQL + Drizzle ORM (Work 6 schema, Work 7 client/DAL) | Relational money/audit data, migrations, type-safe queries. Campaign reads prefer Postgres when `DATABASE_URL` is set and fall back to the illustrative dataset when it is not. |
| Planned auth | Auth.js / better-auth (Work 13) | Email OTP + passkeys, guest giving stays possible. |
| Planned payments | Stripe (cards, wallets, Connect, webhooks) (Work 17) | Proven global rails, KYB, SCA, payouts. |
| Planned jobs | Postgres-backed queue / Inngest (Work 18) | Receipts, payouts, impact reminders. |
| Hosting | Vercel (app) + managed Postgres (Work 21) | Fast path to a global edge audience. |

> Work 1–5 deliberately had **no database**: the product surface was built first. Work 6 added the schema and migration SQL, Work 7 added a lazy typed client and DAL — no runtime connection and no secrets are needed to build the app. Campaign API reads now use Postgres when `DATABASE_URL` is set and otherwise fall back to the illustrative dataset.

## What exists today (Work 9)

- `app/page.tsx` — full responsive landing page (hero, trust pillars, live causes, numbers, transparent ledger, organisation CTA).
- `lib/campaigns.ts` + `app/c/[slug]/page.tsx` — six statically generated public campaign pages (canonical + OpenGraph metadata per cause): legal recipient, verification, use-of-funds allocation, field notes with proof references, donor wall with opt-in anonymity and related causes.
- `components/campaign-directory.tsx` + `lib/campaign-filters.ts` — `/discover` now has live search, theme/country filters, five sort modes, locally saved causes (`localStorage`), a saved-only view, polite result counts and clear empty states.
- `components/campaign-skeleton.tsx` — shimmer cards shown while searches settle; reduced-motion rules keep them static for sensitive users.
- `components/cause-card.tsx` — cards link to their own `/c/[slug]` detail page and to a campaign-aware `/donate?campaign=…` checkout; each card has an accessible bookmark toggle with an `aria-pressed` state.
- `app/donate/page.tsx` + `components/donate-flow.tsx` + `lib/checkout-store.ts` + `lib/gift-storage.ts` — 3-step calm checkout with explicit campaign selection, campaign-specific impact presets, browser-detected and persisted currency, expanded fee story, a dismissible saved-draft nudge, full fee math before submit, fee-cover off by default, guest giving, anonymous option and separate marketing consent.
- `app/gifts/page.tsx` + `components/gift-manager.tsx` — a real `/gifts` page linked from the footer to pause, resume, edit the amount or last four digits, and cancel monthly gifts. Browser-local demo until receipts and magic-links arrive in Work 14.
- `app/[slug]/page.tsx` + `lib/site-pages.ts` — **20 full pages, not anchors**: `/about`, `/careers`, `/press`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/security`, `/help`, `/fees`, `/refunds`, `/discover`, `/how-it-works`, `/transparency`, `/organisations`, `/verify`, `/toolkit`, `/pricing`, `/stories`, `/status`.
- `components/info-page.tsx` — shared editorial page template with sections, FAQ `<details>`, notes and CTAs.
- `components/contact-form.tsx` — accessible mailto contact form with real labels and role=status feedback.
- `components/site-header.tsx` — real route links, `aria-current`, mobile menu with `aria-controls`, and a persisted light/dark theme toggle.
- `db/schema.ts` — Drizzle/PostgreSQL schema: users, organisations, campaigns, monthly_gifts, donations, payouts, ledger_events, verifications and audit_logs. Money is `numeric(14,2)`, guest donations keep `donor_id` null, and the ledger is append-only.
- `drizzle.config.ts` + `envConfig.ts` + `drizzle/0000_tidy_tarot.sql` — generated migration SQL and `db:generate`, `db:migrate`, `db:studio` scripts. No UML files.
- `db/client.ts` + `data/campaigns.ts` — lazy, server-only Drizzle client and typed data access layer. Importing them never opens a connection; `getDb()` throws only when called without `DATABASE_URL`. `/api/campaigns` and `/api/campaigns/[slug]` use this path when `DATABASE_URL` is configured and otherwise serve the illustrative dataset.
- `lib/api/` + `app/api/` — typed API foundation: one `{ ok, data | error, requestId }` envelope, Zod 4 validation with field-level issues, sliding-window rate limits with `X-RateLimit-*` headers, process-local idempotency replay, minimal DTOs and an OpenAPI 3.1 skeleton at `/api/openapi.json`.
- `app/org/apply/page.tsx` + `components/organisation-application.tsx` — four-step organisation onboarding (legal entity, purpose of funds, documents, review). Captures legal name, recipient name, ISO country of registration, registration number, website, contact email, use-of-funds statement and settlement currency.
- `app/api/uploads/route.ts` — multipart document upload endpoint. Validates PDF/JPG/PNG by type, size and magic bytes, hashes bytes with SHA-256, then discards bytes. No document files are retained in this preview.
- `app/api/organisation-applications/` + `app/org/status/` + `components/verification-status.tsx` — idempotent application submission with a private reference/view token and a status page/API showing verification states, allowed transitions and a document checklist. Store is process-local until auth/Work 10 durable review.
- API routes: `GET /api/health`, `GET /api/campaigns`, `GET /api/campaigns/[slug]`, `POST /api/donations`, `POST /api/uploads`, `POST /api/organisation-applications`, `GET /api/organisation-applications/[reference]`, `POST /api/auth/otp/request`, `POST /api/auth/otp/verify`, `POST /api/auth/passkey/register/options`, `POST /api/auth/passkey/register/verify`, `POST /api/auth/passkey/login/options`, `POST /api/auth/passkey/login/verify`, `GET /api/auth/session`, `POST /api/auth/logout`, `POST /api/auth/role`, `POST /api/auth/upgrade`, `GET /api/openapi.json`. Donation POST remains a validated simulation; no payment is taken and no database row is written yet.
- `components/site-footer.tsx` — every footer item now opens its own full page.
- `app/not-found.tsx` — full 404 page.
- `app/layout.tsx` — shared shell: skip link, aurora background, semantic `<main id="main-content">`, header and footer.
- `app/globals.css` — token-driven light/dark themes, 44px+ tap targets, visible focus, reduced-motion support, reusable progress/subtle-surface tokens.
- Full 30-day plan below.

### Run locally

```bash
npm install
npm run dev
# http://localhost:3000, /discover, /c/school-kits-every-village, /donate?campaign=clean-water-close-home
```

Database work is offline by default: `npm run db:generate` regenerates SQL from `db/schema.ts` without a connection. Applying it with `npm run db:migrate` needs `DATABASE_URL` in `.env.local` (see `.env.example`).

API surface: `/api/health`, `/api/campaigns?q=…&tag=…&country=…&sort=…&limit=…&offset=…`, `/api/campaigns/<slug>`, `POST /api/donations` (requires an `Idempotency-Key` header), `POST /api/uploads`, `POST /api/organisation-applications`, `GET /api/organisation-applications/<reference>?token=…` and `/api/openapi.json`. The status page receives its private token in a URL fragment, not a query string.

---

## The 30-workday plan

> Say **“do work day 2”**, **“do work day 3”**, etc. Each workday builds on the previous one and gets committed + pushed to the repo.

### Week 1 — Foundation & product surface

| Work | Focus | Deliverable |
| --- | --- | --- |
| 1 | Brand, architecture, design system, landing + checkout shell | This release: Givora, global positioning, modern stack, polished pages. |
| 2 | Design system v2 + full-page navigation + accessibility pass | ✅ Light/dark theme tokens, skip link, focus states, 20 real full pages for every nav/footer link, accessible contact form, custom 404. Automated axe/Lighthouse gate moves to Work 21. |
| 3 | Public campaign pages | ✅ Six `/c/[slug]` pages with use-of-funds, appended field notes, donor wall with opt-in anonymity, related causes and campaign-aware checkout. Search/filters move to Work 4. |
| 4 | Discover & filters | ✅ `/discover` search, theme/country filters, five sorts, local saved causes, skeleton states, empty states and per-cause SEO metadata. URL-persisted filters move to a later polish pass. |
| 5 | Donation flow upgrade | ✅ Campaign-specific impact presets, browser-detected/persisted currency, expanded fee story, saved-draft nudge and a real `/gifts` management page. Payment rails stay planned for Work 17. |

### Week 2 — Data, identity & trust

| Work | Focus | Deliverable |
| --- | --- | --- |
| 6 | Database design | ✅ Nine Drizzle tables + generated migration SQL, including `monthly_gifts` for Work 5. Money as `numeric(14,2)`, append-only ledger, polymorphic verification/audit refs. Runtime client moves to Work 7. |
| 7 | API foundation | ✅ Five typed Route Handlers, Zod 4 validation, idempotency replay, sliding-window rate limits, error envelope, OpenAPI 3.1 skeleton, lazy server-only DB client and DAL. |
| 8 | Org onboarding | ✅ `/org/apply` application, `/api/uploads` magic-byte validation + SHA-256 hash (bytes discarded), `/api/organisation-applications` idempotent intake, `/org/status` private-token status tracker, legal recipient/country/purpose captured. Campaign API reads now prefer Postgres when configured. |
| 9 | Auth | ? `/sign-in` email OTP + passkeys, `/account` session/role/passkey management, guest-to-account gift claim, role model (donor/organiser self-serve; reviewer/admin staff-assigned), signed HttpOnly session cookie + server-side session record (preview). |
| 10 | Admin trust console | Review queue, flagged campaigns, audit log, country/sanctions block list, manual verification actions. |

### Week 3 — Money movement

| Work | Focus | Deliverable |
| --- | --- | --- |
| 11 | Stripe integration I | Payment intents, cards + Apple/Google Pay, 3DS/SCA, webhook as source of truth, idempotent donation creation. |
| 12 | Stripe Connect | KYB-hosted onboarding, payout holds, trigger payouts only after verification, refund flow. |
| 13 | Multi-currency | Local currency display + manual selector, store charged/settled amounts, FX rate + timestamp, reconciliation export. |
| 14 | Receipts & notifications | Instant on-screen + email receipt with txn ID, gross/net/fee breakdown, magic-link monthly-gift management. |
| 15 | Impact ledger | Immutable event timeline, public query by txn ID, organiser proof uploads (photo/receipt), donor timeline. |

### Week 4 — Platform, polish & launch

| Work | Focus | Deliverable |
| --- | --- | --- |
| 16 | White-label engine | Tenant table, custom domain/theme/logo, per-tenant copy blocks, feature flags, seeded demo tenant. |
| 17 | Organiser dashboard | Real-time metrics (conversion, failed payments, payout queue, recurring churn), campaign builder, updates. |
| 18 | Jobs & reliability | Background workers for receipts/payouts/reminders, retries, dead-letter alerts, health checks. |
| 19 | Internationalisation | EN/FR/ES/AR UI, locale-aware amounts/dates, RTL layout, translated campaign copy. |
| 20 | Security & privacy | CSP, CSRF, PII minimisation, retention/deletion flow, secret scanning, dependency audit. |
| 21 | Testing | Unit tests (Vitest), integration tests (DB + webhooks), E2E donate-to-receipt (Playwright), axe checks. |
| 22 | Observability & CI/CD | Structured logs, error tracking, uptime checks, GitHub Actions → Vercel preview/production, branch protection. |
| 23 | Performance | Core Web Vitals pass, image pipeline, caching strategy, bundle budget, edge rendering for public pages. |
| 24 | Legal & trust pages | Fees & how-it-works, refund policy, privacy/terms, tax-receipt rules explained per issuer, security page. |
| 25 | Payments hardening | Velocity limits, CAPTCHA on risk, dispute flow, failed-payment recovery emails, reconciliation report. |
| 26 | Launch content | Press kit, demo video script, landing proof points, organiser case study template, help centre seed. |
| 27 | Beta cohort | Invite 5 organisations, onboarding calls, instrument activation funnel, collect feedback. |
| 28 | Bug bash & fixes | Triage beta issues, polish mobile checkout, close accessibility gaps, final fee-copy review. |
| 29 | Go-live checklist | Production env, DNS, monitoring alerts, runbooks, rollback plan, status page. |
| 30 | Public launch & handoff | Launch post, repo release/tag, docs handoff, next-quarter roadmap (local payment methods, API, mobile app). |

## Commercial note

Givora is designed to be sold/licensed to organisations that want their own branded giving platform. Work 16 makes white-label a first-class feature; Work 24 makes the commercial/trust story enterprise-ready.
