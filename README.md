# Bared

B2B marketplace for cold-room space in Tunisia. Requirements: `PRD.md`. Rules: `CLAUDE.md`. Progress: `docs/progress.md`.

## Setup (about 10 minutes)
Prerequisites: Node 22 (`.nvmrc`), pnpm (`corepack enable`), Docker Desktop (only for local Supabase, needed from Pass 1), Supabase CLI.

```bash
pnpm install
cp .env.example .env.local   # fill in values; never commit
pnpm dev                     # http://localhost:3000 -> /fr
```

Languages: `/fr` (default), `/ar` (RTL), `/en`.

## Commands
| Command | What |
|---|---|
| `pnpm dev` | dev server |
| `pnpm typecheck` | route types + `tsc` |
| `pnpm lint` / `pnpm format` | ESLint / Prettier |
| `pnpm test` | Vitest unit tests |
| `pnpm e2e` | Playwright (builds, serves on :3100, 360 px mobile) |
| `pnpm build` | production build |
| `supabase start` / `supabase db reset` | local database (Docker required) |

## Notes
- Every user-visible string lives in `messages/{fr,ar,en}.json` (a test enforces identical keys). Use logical Tailwind classes (`ms-`, `pe-`, `start`) so RTL works.
- Service role key is server-only (`src/lib/env.ts`).
- Arabic copy is a first draft and needs native-speaker review before launch.
