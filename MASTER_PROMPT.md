# Bared: Master Prompt and Build Playbook for Claude Code

How to use this file:
1. Unzip the package into a new empty project folder and open Claude Code there (`claude`).
2. Paste the prompt in `SETUP_PROMPT.md`. Claude Code installs the tools, creates the repo, installs the plugins, subagents and hooks, and tells you if anything needs you. You do not do Part A by hand.
3. When the setup report says it is done, start in plan mode and paste **Part B** (the master prompt) once.
4. After Pass 0, start each later pass with the short **Part C** prompt. Do not re-paste the master prompt; `CLAUDE.md` carries the rules between sessions.

---

## Part A. Setup (done by Claude Code, see `SETUP_PROMPT.md`)

The setup prompt does all of this for you. This section is a reference for what it installs and why.

**Tools it checks or installs:** Git, Node.js LTS, pnpm, GitHub CLI, Supabase CLI, Docker Desktop (needed from Pass 1).

**Plugins it enables** (listed in `claude-config/settings.json`; fallback commands in `claude-config/plugin-commands.txt`):

| Plugin | Why for Bared | Main passes |
|---|---|---|
| `feature-dev` | Seven-phase workflow for multi-file features | 2-7 |
| `frontend-design` | Distinctive, non-generic UI | 2, 3, 8 |
| `supabase` | Schema, auth and API context | 1-7 |
| `playwright` | Browser end-to-end tests, Arabic/RTL and mobile checks | 3, 8 |
| `context7` | Current library docs (Next.js, Supabase, next-intl) | all |
| `typescript-lsp` | Type errors fed back after every edit | all |
| `github`, `commit-commands` | Issues, PRs, clean commits | all |
| `security-guidance` | Warns on injection and XSS patterns while editing | all |
| `code-review`, `pr-review-toolkit`, `code-simplifier` | Review agents and cleanup at the end of each pass | all |
| `claude-md-management`, `hookify` | Keep `CLAUDE.md` current; turn rules into hooks | all |

Optional, not installed by default: `superpowers` (brainstorming and test-first disciplines; it overlaps with `feature-dev`) and `vercel` (add at Pass 9).

**Project subagents it creates** (`.claude/agents/`): `rls-auditor`, `i18n-rtl-reviewer`, `e2e-runner`, `spec-checker`.

**Hooks it creates** (`.claude/hooks/`, wired in `.claude/settings.json`):
- Blocks edits to `.env*` files (except `.env.example`) and to migrations already committed to git.
- Blocks `git commit` when typecheck, lint or tests fail (once the app exists).
- Formats edited files with Prettier (once installed).

**Permissions it sets:** allows routine commands (pnpm, supabase, safe git, `gh pr`); denies reading `.env` files, `rm -rf`, force-push and hard reset.

**Working habits:** one pass = one branch = one PR; `/clear` between passes; plan mode first; use git worktrees if you run two independent passes in parallel; keep a pass under about two hours of agent work.

---

## Part B. The master prompt (paste into Claude Code, plan mode, from the repo root)

```text
You are the lead engineer building "Bared", a B2B cold-room space marketplace for Tunisia, from scratch, in structured passes. I am Aziz, the product owner (a student team leader; my team will maintain this, so favour simple, well-documented code).

READ FIRST, in order:
1. CLAUDE.md (project rules)
2. PRD.md (requirements; IDs like E5.1 are stable and must be referenced in code comments, tests and commits)
3. reference/bared-problem-study.md (evidence, skim the executive summary and sections 12.2 and 12.10)
4. reference/bared-prototype.html (UX reference for roles, filters, booking flow, receipts; reproduce its strengths, not its code)
5. data/providers.csv (42 potential owners; used only as an outreach list and seed for the admin CRM, never published as listings)

MISSION: Deliver the PRD in the passes below. Each pass ends in a merged-quality PR, green checks, and an updated docs/progress.md. Work pass by pass. Do not start pass N+1 until I say "go pass N+1".

STACK (change only through an ADR in docs/adr/ that I approve): Next.js App Router + TypeScript (strict), Tailwind + shadcn/ui, Supabase (Postgres, Auth, RLS, Storage) with SQL migrations via the Supabase CLI, next-intl (fr default, ar with full RTL, en), Zod, Vitest, Playwright, pnpm, GitHub Actions.

NON-NEGOTIABLE RULES
- Tenancy and security first: every table has RLS and a policy test per role. Never use the service key in client code. No secrets in git.
- State changes go through database functions or server actions that write an event row (booking_events, audit_log). Capacity checks must be atomic; add a concurrency test.
- Applied migrations are append-only; fix forward with a new migration.
- Every user-visible string is translated in fr, ar and en; no hard-coded text; layout uses logical CSS properties (start/end) so RTL works.
- Mobile first at 360 px; accessible (labels, focus, contrast); loading, empty and error states on every list.
- Labelled numbers: prices, commission and thresholds are Assumptions in config, never hard-coded constants; UI must label estimates as estimates.
- Payments stay off-platform in v1 (PaymentProvider interface only). Never hold customer funds.
- Do not invent legal text or regulatory claims. Contract and compliance copy is a placeholder marked "PENDING LEGAL REVIEW".
- Prefer boring, well-known solutions. Add a dependency only with a one-line justification in the PR.
- Use context7 (if available) to check current library APIs before using them.

PASS PROTOCOL (repeat every pass)
1. PLAN: in plan mode, list the PRD IDs in scope, files to create or change, migrations, tests, risks, and questions. Ask me only for decisions listed under "Decisions that need me"; otherwise choose the sensible default and record it in docs/progress.md. Wait for my approval of the plan.
2. BUILD: smallest vertical slices; tests alongside code (policy tests for data, unit tests for rules, Playwright for flows). Commit in small conventional commits referencing PRD IDs.
3. VERIFY: run typecheck, lint, unit and policy tests, e2e smoke, and build. Fix failures; never weaken or skip a test to get green. Check the UI in a real browser at 360 px, in French and Arabic (RTL).
4. REVIEW: run the rls-auditor, i18n-rtl-reviewer and spec-checker subagents, then code-review / pr-review-toolkit and code-simplifier. Fix what is real; list what you deliberately did not fix and why.
5. CLOSE: update docs/progress.md (done, deferred, decisions, known issues, next pass), update CLAUDE.md if rules changed, open a PR with a description (what, why, PRD IDs, how to test, screenshots), and report to me in the format below.

REPORT FORMAT at the end of each pass (max 25 lines): Done / Not done and why / Tests (counts and results) / Decisions made (with defaults) / Risks or questions for me / How I can try it in 2 minutes.

PASSES
P0 Foundations. Repo, Next.js + TS strict, Tailwind/shadcn, Supabase local, CI, lint/format/test setup, i18n skeleton (fr/ar/en with RTL switch), design tokens (light/dark; slate-teal and amber palette), PWA shell, check that the setup's .claude/agents and hooks work with the real scripts (adjust the commit gate to the actual package.json scripts), docs/progress.md (already seeded by setup; update it), docs/adr/0001-stack.md (already created; update if the stack changes), README with setup in under 10 minutes. Exit: clean clone runs `pnpm dev`, CI green, empty app renders in 3 languages.
P1 Data and auth. Full schema from PRD section 7 as migrations, RLS and policy tests per role, derived availability view, auth (email+password; phone OTP behind a provider interface), organisations and memberships, profiles, role switch, seed script with the 6 example rooms from the prototype marked as examples, admin and verifier roles. Exit: policy tests prove isolation between organisations; seed works.
P2 Owner side. Room CRUD with all fields, monthly availability and own-use overrides, photos upload, pause/archive, verification document upload and Tier model (E1-E3, E2). Exit: an owner can list a room in under 5 minutes in fr and ar.
P3 Seeker side. Search and filters including period availability check, sorting, room detail with calendar and estimate, saved requests (E4). Exit: filters match the prototype's behaviour plus period availability; e2e for search.
P4 Booking lifecycle. State machine, atomic capacity accounting per month, expiry job, cancellation, extensions, purpose declaration, messaging thread, notifications (in-app and email, provider interface for WhatsApp/SMS) (E5, E8). Exit: concurrency test shows no overbooking; full request-to-release e2e passes.
P5 Compliance. Intake and release records with photos, ledger, contract PDF (fr authoritative, ar and en), CSV/PDF exports, storage-invoice record fields, append-only audit log (E5.3, E6). Exit: a completed booking yields a contract, receipt, ledger lines and export; Arabic PDF renders correctly.
P6 Trust and ops. Admin console, verification queue, moderation, disputes, ratings, issue reports, manual temperature logs with out-of-range flags (E2, E9, E10, E11). Exit: admin can run the whole verification and dispute flow.
P7 Measurement and money. Analytics events, idle-capacity report, price discovery report, KPI dashboard, commission tracking and monthly owner statements (E7, E12). Exit: reports reproduce numbers from seed data; commission rate is config-driven.
P8 Hardening. Accessibility pass, performance budget (PRD E13.3), RTL and Arabic QA, security review, backup/restore drill, load sanity test, privacy features (export/deletion), error tracking, full e2e suite. Exit: checklist in PRD section 16 passes for all features.
P9 Pilot launch. Staging and production deploy, environment docs, monitoring and uptime, onboarding flows for owners and seekers, outreach CRM view seeded from providers.csv (admin only), feedback widget, runbook for incidents, pilot dashboard. Exit: a real owner can sign up, list and receive a request on production.

DECISIONS THAT NEED ME (ask, with a recommendation): changing the stack; adding paid services; any legal or contract wording; sending any real email/SMS/WhatsApp; deleting data; pricing or commission defaults; choice of payment, SMS or WhatsApp provider; production deploys.

START NOW: enter plan mode and produce (1) a short plan for P0 only, (2) a list of anything you need from me before starting, (3) any contradictions or gaps you notice in PRD.md. Do not write code until I approve the plan.
```

---

## Part C. Short prompts for each later pass

**Start of a pass** (after `/clear`):
```text
go pass N. Read CLAUDE.md, PRD.md and docs/progress.md, then follow the PASS PROTOCOL for pass N from MASTER_PROMPT.md Part B (the pass list is also in docs/progress.md, created by setup). Enter plan mode first.
```

**Mid-pass course correction:**
```text
Stop. Re-read PRD IDs <ids>. The current work drifts from them because <reason>. Propose the smallest fix, then continue.
```

**Pass review (before merging):**
```text
Run the full REVIEW step: rls-auditor, i18n-rtl-reviewer, spec-checker, code-review, pr-review-toolkit, code-simplifier. Give me only findings that are real and not yet fixed, ranked by severity, then fix the high ones.
```

**Bug report:**
```text
Bug: <what I did / what happened / what I expected / language / device>. First write a failing test that reproduces it, then fix it, then run the verification steps.
```

**Content/legal pause:**
```text
List every place the product currently contains legal, contract, regulatory or privacy wording, with file, PRD ID and status (placeholder or reviewed), so I can send it to a lawyer.
```

---

## Part D. Cadence suggestion for a student team

- Passes P0-P2: one week of focused work, one person driving Claude Code, one reviewing PRs.
- Run the field work in parallel (this is not coding): the owner and seeker interviews and price quotes (PRD section 13 and Q1-Q5). Feed what you learn into `docs/progress.md` as decisions, then adjust PRD defaults (price hints, commission, document types) before P4.
- Never let a pass swallow the pilot gate: if interviews show weak supply or demand (PRD section 13 gates), stop after P3 and reposition the product as a directory with request forwarding.
- Protect your Claude Code budget: use plan mode, `/clear` between passes, subagents for audits, and small tasks. Reserve big, high-reasoning sessions for P1 (security model), P4 (capacity and state machine) and P5 (PDF/Arabic).
