import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Each test run gets a fresh in-memory PGlite database: no Postgres server needed.
    // To test against a real Postgres instead, set TEST_DATABASE_URL.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
    env: {
      ...(process.env.TEST_DATABASE_URL
        ? { DATABASE_URL: process.env.TEST_DATABASE_URL }
        : { DATABASE_URL: "", PGLITE_DIR: "memory://" }),
      RATE_LIMIT_SECRET: "test-secret",
      RATE_LIMIT_REQUESTS: "5",
      RATE_LIMIT_WINDOW_MINUTES: "10",
      SMTP_HOST: "smtp.test.invalid",
    },
  },
});
