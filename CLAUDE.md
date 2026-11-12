# CLAUDE.md: Bared project rules

Bared is a B2B marketplace where people who need cold storage find and book space in cold rooms with spare capacity in Tunisia, with a compliant per-tenant stock record for every booking. Product owner: Aziz (Enactus ESPRIT ICT).

## Source of truth
- `PRD.md`: requirements. IDs (E1.1, E5.2...) are stable. Reference them in code comments, tests, commits and PRs.
- `docs/progress.md`: current pass, done, deferred, decisions, known issues. Update at the end of every pass.
- `docs/adr/`: architecture decisions. Stack changes need an ADR approved by Aziz.
- `reference/`: problem study (evidence) and the HTML prototype (UX reference only; do not port its code).
- `data/providers.csv`: outreach list of potential owners. Admin-only. Never published as listings.

## Stack
Next.js App Router, TypeScript strict, Tailwind + shadcn/ui, Supabase (Postgres, Auth, RLS, Storage), next-intl (fr default, ar RTL, en), Zod, Vitest, Playwright, pnpm, GitHub Actions.

## Commands
- Install: `pnpm install`
- Dev: `pnpm dev` (opens /fr; /ar is RTL, /en)
- Typecheck: `pnpm typecheck`
- Lint/format: `pnpm lint` / `pnpm format`
- Unit + policy tests: `pnpm test`
- E2E: `pnpm e2e` (Playwright, 360 px, builds and serves on :3100)
- DB: `supabase start`, `supabase db reset`, `supabase migration new <name>`

## Rules
1. **Security.** RLS on every table with a policy test per role. Service key never in client code. No secrets in git. Private buckets for documents.
2. **Migrations** are append-only once applied. Fix forward.
3. **State changes** write an event row and an audit entry. Booking capacity checks are atomic and tested for concurrency.
4. **i18n.** No hard-coded user-visible strings. Keys in fr, ar, en. Use logical CSS (`ms-`, `me-`, `ps-`, `pe-`, `start`/`end`) so RTL works.
5. **UI.** Mobile first at 360 px, accessible, light and dark themes, loading/empty/error states, no browser alert/confirm dialogs.
6. **Numbers.** Prices, commission, thresholds are config, labelled as assumptions; estimates labelled as estimates.
7. **Payments** are off-platform in v1; use the `PaymentProvider` interface. Never hold customer funds.
8. **Legal.** Do not invent legal or regulatory claims. Contract and compliance text is marked "PENDING LEGAL REVIEW" until Aziz says it is reviewed.
9. **Dependencies.** Add only with a one-line justification in the PR. Check current docs (context7) before using library APIs.
10. **Tests.** Never weaken or skip a test to get green. Write a failing test first for bugs.
11. **Commits.** Small, conventional (`feat(E5.1): ...`), one pass = one branch = one PR.
12. **Ask Aziz** before: changing the stack, paid services, legal/contract wording, sending real email/SMS/WhatsApp, deleting data, pricing/commission defaults, choosing payment/SMS/WhatsApp providers, production deploys.

## Domain glossary
- **Seeker**: business needing cold space. **Owner**: business offering space.
- **Tonne-month**: one tonne stored for one month. Price unit: DT per tonne-month.
- **Booking states**: requested, confirmed, stored, released, plus declined, cancelled, expired, disputed.
- **Tiers**: 0 unverified, 1 documents reviewed, 2 site-verified.
- **Free tonnes (per month)** = capacity - own use - confirmed/stored bookings overlapping that month.

## Definition of done
See `PRD.md` section 16.
