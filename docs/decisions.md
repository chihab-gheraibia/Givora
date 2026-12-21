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

## Work 3

- Added `lib/campaigns.ts` as a single typed illustrative dataset reused by cards, `/discover`, campaign detail pages and checkout. Still no database; this keeps names, amounts, verification dates and recipient facts consistent across the product.
- Created `app/c/[slug]/page.tsx` with `generateStaticParams()` and `generateMetadata()`; six campaign pages are statically generated with canonical + OpenGraph metadata.
- Campaign pages show legal recipient, verification date, recheck date, purpose of funds, allocation percentages, appended field notes with proof references, opt-in donor wall and related causes.
- Cause cards now open the detail page by default; the donation arrow carries `?campaign=<slug>` so the checkout never guesses the recipient.
- Checkout requires explicit campaign selection on direct `/donate`, displays verification date and legal recipient, and supports changing the campaign before confirmation. Fee cover remains off by default; guest giving, anonymity and separate marketing consent are preserved.
- Dates are formatted without locale/timezone drift in the client checkout; no preselected campaign or tip is injected.
- Work 4 delivered search, theme/country filters, sorting and locally saved causes on top of this shared dataset.

## Work 4

- Kept `/discover` inside the existing `app/[slug]/page.tsx` static route so every footer link remains a whole page and no duplicate static segment is generated.
- Added `lib/campaign-filters.ts` as a pure helper: reusable search across titles, organisations, themes, countries, summaries, purposes and legal recipients; five explicit sort modes; no hidden ranking.
- `CampaignDirectory` is a narrow Client Component; campaign data is still passed from the Server Component, so static HTML, metadata and SEO are preserved.
- Search uses a React transition so the input stays responsive; skeleton cards appear while the deferred query settles, with an `sr-only` status announcement.
- Saved causes are stored under `givora-saved-campaigns` in `localStorage` via `useSyncExternalStore`, with a stable server snapshot to avoid hydration mismatches. Storage failure is non-fatal and the in-memory list still works.
- Bookmark toggles use `aria-pressed`, the saved-only view has its own empty state, and result counts are announced with `role="status"` / `aria-live="polite"`.
- Filters are intentionally session-local for this build; shareable URL query parameters are deferred to a later polish pass so the current route stays fully static.

## Work 5

- Added four illustrative `impactPresets` (amount → outcome) to every campaign in the typed dataset. They appear only at checkout, are labelled as examples rather than guarantees, and fall back to neutral presets on the direct `/donate` route.
- Checkout currency is detected from `navigator.language` / `Intl` on a first visit, remembered only after a manual change, and the source is explained next to the selector. No silent conversion is implied.
- Moved checkout state into `lib/checkout-store.ts` with `useSyncExternalStore`: browser storage is hydrated after mount through an external-store event instead of synchronous `setState` in an effect, and a stable server snapshot keeps SSR and hydration identical.
- Draft persistence stores only non-sensitive fields (campaign, amount, currency, frequency, fee cover, step). Email, display name and card details are never written to `localStorage`. A dismissible “We saved your place” notice explains the restore.
- Expanded fee copy: 0% platform fee, illustrative 2.9% + 0.30 processing shown before submit, FX disclosure, and an explicit fee-cover contribution that is off by default and never reduces the beneficiary amount.
- Monthly gifts chosen at checkout are recorded in browser storage with an ID, status, created date and card last four. `/gifts` is a real footer-linked full page where a donor can pause, resume, change the amount or last four, or cancel; cancelled gifts stop future charges without rewriting past gifts.
- The gift manager clearly states it is a browser-local demo until Work 14 adds instant receipts and magic-link management.
- Work 5 validation: `npm run lint` and `npm run build` pass; 31 static pages are generated, with `/donate` dynamic and `/gifts` static.

## Work 6

- Read the installed Next.js guides on environment variables, data security and multi-tenancy before writing code. Credentials stay server-side via `process.env`; `envConfig.ts` uses `@next/env`'s `loadEnvConfig` so Drizzle Kit (which runs outside Next) sees the same `.env*` files.
- Added `drizzle-orm`, `drizzle-kit` and `@next/env` plus `db:generate`, `db:migrate` and `db:studio` scripts. Drizzle Kit 0.31 types require `dbCredentials.url` (not `connectionString`); `generate` stays offline with a harmless local fallback URL.
- Generated `drizzle/0000_tidy_tarot.sql` plus journal/snapshot metadata from a single typed `db/schema.ts`. No UML or legacy SQL-model artifacts — migration SQL is the source of truth for schema changes.
- Nine tables: `users`, `organisations`, `campaigns`, `monthly_gifts`, `donations`, `payouts`, `ledger_events`, `verifications`, `audit_logs`. Nine Postgres enums cover roles, verification, campaign/donation/payout/gift states and ledger event types.
- All money columns are `numeric(14,2)` (FX rate `numeric(18,8)`); no floats. UUID primary keys default to `gen_random_uuid()` (Postgres 13+), while ledger and audit tables use append-only `bigserial`.
- Guest giving is a first-class constraint: `donations.donor_id` and `monthly_gifts.donor_id` are nullable, while `email`, `anonymous` and `marketing_consent` are explicit columns. `monthly_gifts` persists the Work 5 browser feature ahead of Work 14 receipts.
- Fee truth is stored, not recomputed: beneficiary amount, optional fee cover, processing fee, 0% platform fee and the charged amount are separate columns, alongside settlement currency, FX rate and timestamp.
- `verifications` and `audit_logs` use polymorphic subject/target columns instead of fake foreign keys to "one of several tables"; `before`/`after` JSONB captures audit diffs.
- White-label/tenant columns are deliberately absent: Work 16 will add them in a separate migration, keeping this one single-tenant and reviewable.
- No route or component imports the schema yet, so the public build still produces the same 31 static pages plus dynamic `/donate`. Typed client and DAL arrive in Work 7.
- Work 6 validation: `npm run db:generate` reports "No schema changes" on a second run; `npm run lint` and `npm run build` pass. Production dependencies audit clean (four moderate advisories are dev-only drizzle-kit toolchain transitive packages).

## Work 7

- Read the installed Next.js guides on Route Handlers (including the promise-based `params` argument), Backend-for-Frontend and data security before writing code. Route handlers are typed with an explicit `{ params: Promise<{ slug: string }> }`, JSON parsing is wrapped in `try/catch`, and error messages never expose internals.
- Installed `zod` 4, `postgres` and `server-only`, and honoured the Work 6 promise with a lazy server-only `getDb()` plus a typed DAL in `data/campaigns.ts`. The app still builds and runs without `DATABASE_URL`; routes keep the illustrative dataset until Work 8.
- One envelope everywhere: `{ ok, data | error, requestId }`. `x-request-id` is echoed only when it matches a safe format, otherwise a UUID is minted. All API responses use `Cache-Control: no-store`.
- Zod schemas cover campaign query params, slug params and a strict donation body. `validationDetails` flattens issues to `{ path, message, code }` so clients get actionable field errors rather than a raw Zod dump. The country filter accepts names because the illustrative dataset uses names; ISO codes arrive with Work 8.
- Sliding-window rate limiting emits `X-RateLimit-Limit/Remaining/Reset` and `Retry-After`. Idempotency uses a fingerprint of the normalised input: replay returns the original status and body, while reusing a key with different details returns 409. Both stores are process-local and documented as moving to a shared store in Work 22.
- Minimal DTOs in `lib/api/dto.ts` keep internal campaign records out of responses. `POST /api/donations` is an honest simulation: it checks the campaign, stores beneficiary amount, optional fee cover, processing fee, 0% platform fee and charged amount, and states that no payment was taken.
- `lib/api/openapi.ts` exposes an OpenAPI 3.1 skeleton at `/api/openapi.json` with the five routes, error envelope and donation request schema.
- Smoke-tested against `next start`: health 200, list/detail 200, unknown slug 404 envelope, spec 200, donation 201, replay returned the same donation id, invalid body 400 with field details. Rate-limit headers were present.
- Work 7 validation: `npm run lint` and `npm run build` pass; 31 static pages remain, with five dynamic API routes plus dynamic `/donate`.

## Work 8

- Read the installed Next.js guide on forms and server actions before building the flow. The onboarding UI stays client-driven because it coordinates multi-file uploads, step validation and a private reference handoff; the route handlers remain the trust boundary and repeat every check server-side.
- Added `/org/apply`, a four-step application that captures the legal entity name, trading name, legal recipient name (the name donors will see), ISO 3166-1 alpha-2 country of registration, registration number, website, review contact email, purpose of funds and settlement currency. Required consents are explicit: accuracy/authority is required, update emails are separate and optional.
- Added `POST /api/uploads` for multipart verification documents (PDF/JPG/PNG, 5 MB max, 12 per intake). The API re-checks type and size, verifies magic bytes, hashes the bytes with SHA-256, issues a private upload token and discards the bytes. No document file is written to disk or committed to the repo; durable object storage is deferred to KYB/Work 12.
- Added `POST /api/organisation-applications` (idempotent) and `GET /api/organisation-applications/[reference]?token=…`. The store is process-local and holds only metadata (names, country, purpose, document digest/name/size). The view token is required for status reads and is not confirmed by a 404.
- Added `/org/status` with a private-token lookup, document checklist, timeline and a reviewer-state preview (submitted, document check, in review, changes requested, approved, rejected, withdrawn) with allowed transitions. No reviewer is connected until Work 10.
- Kept the Work 8 DAL promise: `data/campaigns.ts` now exposes typed active-campaign queries and `/api/campaigns`/`/api/campaigns/[slug]` read from Postgres when `DATABASE_URL` is set, otherwise they fall back to the illustrative dataset. The build still needs no database.
- Updated the footer and organisation CTAs to link to the real application/status pages, and extended the OpenAPI skeleton to v0.8.0 with the new org endpoints and schema.
- Smoke-tested against `next start`: uploads 201 with digests, bad magic bytes 400, application 201, idempotent replay 201 with the same reference, status 200, wrong token 404, campaign source `illustrative-dataset`.
- Hardened the intake after the first smoke pass: `resolveUploads` now checks the submitted token, kind, name, size and digest against the upload record before consuming it, so a supporting file cannot be relabelled as a required document; duplicate tokens are rejected and consumed uploads no longer count towards the per-intake limit.
- The status handoff uses a URL fragment (`#reference=…&token=…`) rather than a query string, so the private view token is not sent in the page request, Referer header or access log. Query-string links from earlier previews still work.
- File inputs are collected outside the `setFiles` updater so a double-invoked React updater cannot upload every document twice.
- Database-backed campaign filters now map full country names to ISO alpha-2 codes and sort with `NULLS LAST`, matching the illustrative-dataset behaviour.
- Work 8 validation: `npm run lint` and `npm run build` pass; 33 static pages, 8 dynamic API routes, dynamic `/donate`.

## Work 9

- Read the installed Next.js guide on authentication before implementing. Kept auth server-first: route handlers validate input and own sessions; client components only collect credentials and call the API.
- Implemented passwordless auth in two modes: **email OTP** (6-digit code, SHA-256/HMAC-hashed at rest in the preview store, 10-minute TTL, max 5 attempts, 45s resend guard) and **passkeys** (WebAuthn via `@simplewebauthn/server` + `@simplewebauthn/browser`, resident-key preferred, user verification preferred).
- Sessions are signed HS256 JWTs in an HttpOnly `givora_session` cookie (`SameSite=Lax`, `Secure` in production, 14-day expiry) plus a server-side session record keyed by session id. Sign-out deletes the server record and clears the cookie. `getAuth()` verifies signature, expiry, issuer/audience, then confirms the session record still exists.
- Auth state is process-local (preview) like Work 8 org intake: users, OTPs, challenges, passkeys and sessions live in a global dev-safe store and are not durable across serverless instances/restarts. Durable accounts/sessions move to Postgres when DB-backed auth lands.
- OTP delivery is preview-only (no email provider configured). In non-production the code is returned in the API response for testing and logged server-side; production requires an explicit `AUTH_EXPOSE_OTP_PREVIEW=true` escape hatch or, preferably, a real provider (next work).
- Added a role model: `donor`, `organiser`, `reviewer`, `admin`. Donor/organiser are self-serve from `/account`; reviewer/admin are reserved for staff assignment (admin console arrives in Work 10). Role changes are blocked for privileged roles unless performed by an admin.
- Guest-to-account upgrade: `/account` can claim local browser-stored monthly gifts for the signed-in email via `POST /api/auth/upgrade`. The claim is recorded server-side in preview memory; durable ownership/receipt linking arrives with Work 11/14.
- Added `/sign-in` and `/account` pages, header/footer links, and a donate-flow/gifts hint pointing guests to sign-in. OpenAPI bumped to v0.9.0 and health reports `auth: preview-session-store`.
- Work 9 validation: `npm run lint` and `npm run build` pass (35 static pages incl. `/sign-in` and `/account`; 19 dynamic API routes incl. auth endpoints; dynamic `/donate`). Re-smoke-tested after hardening: application 201, replay keeps the reference, status 200 with three documents, wrong token 404, relabelled document rejected.
