# Bared: progress

**Project:** Bared, a B2B marketplace for cold-room space in Tunisia.
**Status:** Setup complete, Pass 0 not started.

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

## Deferred

## Known issues
