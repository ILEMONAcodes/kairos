import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

/**
 * One end-to-end test against the production build. It uses the Chrome
 * installed on this machine (no browser download) and an in-memory PGlite
 * database, so each run starts clean and never touches .data/pglite.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "phone",
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/health`,
    // The build runs first, so allow for a slow machine.
    timeout: 600_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: "",
      PGLITE_DIR: "memory://",
      RATE_LIMIT_SECRET: "e2e-secret",
      SMTP_HOST: "",
    },
  },
});
