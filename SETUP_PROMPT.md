# Bared: automatic setup (replaces the manual "Part A")

Claude Code does the whole environment setup. You only do the four things in "Your part", then paste one prompt.

## Your part (about 5 minutes)
1. Unzip `bared-build.zip` into a new empty folder for the project (for example `C:\Users\<you>\bared`). The folder must contain `PRD.md`, `CLAUDE.md`, `MASTER_PROMPT.md`, `SETUP_PROMPT.md`, `claude-config/`, `reference/` and `data/`.
2. Open a terminal in that folder and run `claude` (Claude Code).
3. Paste the prompt below. Approve the permission prompts when they appear (installs, git, GitHub).
4. If Claude says it needs you, do only that thing and tell it "continue". The possible cases are: sign in to GitHub (`gh auth login`), start Docker Desktop (or restart Windows after its install), and accept the plugin trust prompt when you reopen the folder.

You do not need accounts for Supabase or Vercel until Pass 9; local development uses neither.

## The setup prompt (paste into Claude Code)

```text
You are setting up the development environment for "Bared" in the current folder. Do all of it yourself; only stop for things that truly need me (listed at the end). Do NOT start Pass 0 or write application code. Setup only.

FIRST, read: CLAUDE.md, PRD.md (section 9 only), MASTER_PROMPT.md (Part B, rules and pass list), everything in claude-config/.

Work through these steps in order. Keep a checklist as you go. Never loop on a failing install: try one alternative, then record it as "needs Aziz" and continue.

1. DETECT. Operating system, shell (PowerShell, Git Bash, WSL), and available package managers (winget, scoop, npm). Use what is present. On Windows prefer winget, then scoop. Write commands for the detected shell.

2. PREREQUISITES. Check versions and install only what is missing, nothing else:
   - Git
   - Node.js LTS (current LTS, 20 or newer)
   - pnpm (via `corepack enable` then `corepack prepare pnpm@latest --activate`, else `npm i -g pnpm`)
   - GitHub CLI (`gh`)
   - Supabase CLI (scoop or winget package if available; otherwise it can run through `npx supabase`; verify with `supabase --version`)
   - Docker Desktop (needed for local Supabase). If missing, install it with winget but do not wait for it: it may need WSL2, virtualization, or a Windows restart. If `docker info` fails, record "Docker not running" for me and continue. Pass 1 is blocked until it works; Pass 0 is not.
   Show me a table: tool, version found or installed, status.

3. REPOSITORY. `git init` (default branch main) if not already a repo. Create `.gitignore` (node_modules, .next, .env*, !.env.example, supabase/.temp, playwright-report, test-results, coverage, .DS_Store, *.log, .claude/settings.local.json) and `.gitattributes` (`* text=auto eol=lf`, and binary rules for images and PDFs). Create the folders `docs/adr`, `docs/setup`, `.claude`. Do not create application code.

4. CLAUDE CONFIG. Copy `claude-config/settings.json` to `.claude/settings.json`, `claude-config/hooks/` to `.claude/hooks/`, and `claude-config/agents/` to `.claude/agents/`. Before keeping them, verify the settings.json schema (permissions, enabledPlugins, hooks with matchers, exit code 2 to block) against the current official Claude Code documentation (fetch the docs pages for settings, hooks and subagents) and fix anything that is out of date. Run each hook script once with sample JSON on stdin to prove it works (`.env.local` must be blocked; `.env.example` must pass). Keep the `claude-config/` folder in the repo as the source copy.

5. PLUGINS AND MCP. The plugins are listed under `enabledPlugins` in `.claude/settings.json`. Then try to install them from the shell if the CLI supports it (check `claude plugin --help`; for example `claude plugin install <name>@claude-plugins-official`). Verify with `claude plugin list` if available. For any plugin whose name does not exist, remove it from settings.json and note it. If the CLI cannot install plugins, do not improvise: leave `claude-config/plugin-commands.txt` as the fallback and tell me to paste it (it needs a restart of Claude Code and the plugin trust prompt). Install `typescript-language-server` and `typescript` globally with npm only if the typescript-lsp plugin is enabled. Do not add any other MCP server or plugin.

6. GITHUB. Run `gh auth status`. If signed in: create a private repository named `bared` under my account (ask me the owner only if there is more than one choice), set `origin`, make the initial commit (message: "chore: project setup and requirements"; the commit hook is a no-op until package.json exists), and push `main`. If not signed in: record "needs gh auth login" and continue; do not try to automate the login.

7. DOCS. Create `docs/progress.md` containing: project name, current status "Setup complete, Pass 0 not started", the pass list P0-P9 with one line each copied from MASTER_PROMPT.md, and an empty "Decisions", "Deferred" and "Known issues" section. Create `docs/adr/0001-stack.md` recording the stack in PRD section 9 as "Accepted" with date, alternatives considered in one line each, and the consequence that stack changes need an ADR. Create `.env.example` with placeholder keys only (SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY with a comment that the last never goes to the client), no real values.

8. VERIFY. Re-run the checks: tool versions, `git status` clean after the commit, hooks tested, agents present (list `.claude/agents`), settings.json valid JSON. Do not start Docker containers or Supabase.

9. REPORT. Write `docs/setup/setup-report.md` and print the same in the chat, at most 25 lines, in this format:
   Done: ...
   Installed: tool and version list
   Needs you: numbered list of the only things I must do, each with the exact command or click (e.g. "run: gh auth login", "start Docker Desktop, then tell me 'docker ready'", "restart Claude Code in this folder and accept the plugin trust prompt")
   Not done and why: ...
   Next: "Say 'go pass 0' to begin. I will start in plan mode."

RULES: install only the tools listed; no global config changes except installing those tools; never print or store secrets; never push anything except the initial commit; never run destructive commands; stop and ask only for the "Needs you" items.
```

## After setup
- If the report says "Needs you", do those, then in the same Claude Code window say `continue setup`.
- When the report says it is done, start the build with Part B of `MASTER_PROMPT.md` (paste once, plan mode), then use the short Part C prompts for each pass.
- Quick sanity check: run `/plugin` to see the enabled plugins and `/agents` to see the four project subagents.
