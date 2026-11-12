# Bared: progress

**Project:** Bared, a B2B marketplace for cold-room space in Tunisia.
**Status:** Pass 0 built on branch `pass-0-foundations`, PR open. Pass 1 not started (blocked on Docker).

## Passes
- P0 Foundations: repo, Next.js + TS strict, Tailwind/shadcn, Supabase local, CI, lint/format/test setup, i18n skeleton (fr/ar/en with RTL), design tokens, PWA shell, hooks and agents check.
- P1 Data and auth: full schema from PRD section 7, RLS and policy tests per role, availability view, auth, organisations and memberships, seed, admin and verifier roles.
- P2 Owner side: room CRUD, monthly availability and own-use overrides, photos, pause/archive, verification documents and tiers (E1-E3).
- P3 Seeker side: search and filters with period availability, sorting, room detail with calendar and estimate, saved requests (E4).
- P4 Booking lifecycle: state machine, atomic capacity per month, expiry job, cancellation, extensions, messaging, notifications (E5, E8).
- P5 Compliance: intake and release records, ledger, contract PDF (fr authoritative), exports, audit log (E5.3, E6).
- P6 Trust and ops: admin console, verification queue, moderation, disputes, ratings, temperature logs (E2, E9, E10, E11).
- P7 Measurement and money: analytics, idle-capacity and price reports, KPI dashboard, commission tracking, owner statements (E7, E12).
- P8 Hardening: accessibility, performance budget, RTL/Arabic QA, security review, backup drill, privacy features, full e2e.
- P9 Pilot launch: staging and production deploy, monitoring, onboarding, outreach CRM from providers.csv (admin only), runbook.

## Decisions
- P0: server pages pass `locale` explicitly to next-intl (ambient request locale resolved to French here). `loading` and `not-found` are client components reading the layout provider; a catch-all route renders the localized not-found.
- P0: French is always the default; browser-language auto-detection is off (E13.1).
- P0: shadcn-style Button hand-written on our tokens instead of running the shadcn CLI; add components as needed.
- P0: PWA shell is a hand-written service worker (network first for pages, offline page fallback); no PWA dependency.
- P0: Arabic digits: prices use Latin digits in Arabic (nu-latn). To confirm with a native reviewer.
- P0: Next.js 16 uses `src/proxy.ts` (replaces middleware) for locale routing.

## Deferred
- Arabic copy native review (before launch).
- Real PWA icons (placeholder SVG now).
- Supabase local start and migrations (Pass 1, needs Docker).

## Known issues
- Arabic price shows visually as "DT 65" in RTL (bidi order of number and unit). Check with a native reviewer whether to use "65 د.ت" instead.
- Docker Desktop not installed (winget install failed on the admin prompt).
- Plugins not installed yet (CLI unusable on this Windows build); fallback list in claude-config/plugin-commands.txt.
