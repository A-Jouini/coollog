// PostToolUse: format the edited file with Prettier when the project has it. Never fails the edit.
import { execSync } from "node:child_process";
import fs from "node:fs";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
try {
  const file = JSON.parse(raw)?.tool_input?.file_path;
  if (file && /\.(ts|tsx|js|mjs|json|css|md)$/.test(file) && fs.existsSync("node_modules/.bin")) {
    execSync(`pnpm exec prettier --write "${file}"`, { stdio: "ignore" });
  }
} catch {}
process.exit(0);
