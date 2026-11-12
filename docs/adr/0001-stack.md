# ADR 0001: Technology stack

- **Status:** Accepted
- **Date:** 2026-11-12
- **Source:** PRD.md section 9

## Decision
- App: Next.js (App Router), TypeScript strict, Tailwind CSS, shadcn/ui, PWA.
- Backend: Supabase (Postgres, Auth, Row Level Security, Storage, Realtime), migrations via the Supabase CLI.
- i18n: next-intl (fr default, ar with RTL, en). Validation: Zod.
- Tests: Vitest (unit and policy tests), Playwright (e2e, Arabic/RTL, mobile).
- Tooling: pnpm, GitHub Actions CI. Hosting: Vercel plus Supabase cloud in an EU region (to confirm).
- PDF: server-side with Arabic shaping support (to verify in Pass 5). Notifications: provider interface.

## Alternatives considered
- Custom Node/Express API + separate Postgres: more code and hand-written tenancy checks; RLS gives isolation with less code.
- Firebase: weaker relational model and no row-level SQL policies.
- Django or Rails: fine, but a single TypeScript language suits the student team better.
- Plain React SPA: loses server rendering and simple routing for SEO and mobile performance.

## Consequences
- One repo, one language, strong tenant isolation through RLS.
- Any stack change needs a new ADR approved by Aziz.
