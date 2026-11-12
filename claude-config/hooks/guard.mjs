// PreToolUse guard: blocks edits to secrets and to already-committed migrations.
// Reads the hook JSON from stdin. Exit code 2 blocks the tool call and shows stderr to Claude.
import { execSync } from "node:child_process";
import path from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
let input = {};
try { input = JSON.parse(raw); } catch { process.exit(0); }

const file = input?.tool_input?.file_path;
if (!file) process.exit(0);

const rel = path.relative(process.cwd(), path.resolve(file)).replaceAll("\\", "/");
const base = path.basename(rel);

if (/^\.env(\..+)?$/.test(base) && base !== ".env.example") {
  console.error(`Blocked: ${rel} may hold secrets. Edit .env.example and ask Aziz to set real values.`);
  process.exit(2);
}

if (rel.startsWith("supabase/migrations/")) {
  try {
    execSync(`git ls-files --error-unmatch "${rel}"`, { stdio: "ignore" });
    console.error(`Blocked: ${rel} is already committed. Migrations are append-only; create a new migration instead.`);
    process.exit(2);
  } catch {
    // not tracked yet: a new migration may be written freely
  }
}
process.exit(0);
