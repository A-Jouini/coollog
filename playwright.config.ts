import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  retries: process.env.CI ? 1 : 0,
  use: {
    launchOptions: process.platform === "win32" ? { channel: "msedge" } : {},
    baseURL: "http://localhost:3100",
  },
  projects: [{ name: "mobile-360", use: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 } } }],
  webServer: {
    command: "pnpm build && pnpm exec next start -p 3100",
    url: "http://localhost:3100/fr",
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
