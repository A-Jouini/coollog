// PreToolUse gate: before `git commit`, run lint and tests (when the app exists).
import { execSync } from "node:child_process";
import fs from "node:fs";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
let input = {};
try { input = JSON.parse(raw); } catch { process.exit(0); }

const cmd = input?.tool_input?.command ?? "";
if (!/\bgit\s+commit\b/.test(cmd)) process.exit(0);
if (!fs.existsSync("package.json")) process.exit(0);

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const scripts = pkg.scripts ?? {};
for (const name of ["typecheck", "lint", "test"]) {
  if (!scripts[name]) continue;
  try {
    execSync(`pnpm ${name}`, { stdio: "pipe" });
  } catch (e) {
    console.error(`Commit blocked: \`pnpm ${name}\` failed.\n` + String(e.stdout ?? "").slice(-1500) + String(e.stderr ?? "").slice(-1500));
    process.exit(2);
  }
}
process.exit(0);
