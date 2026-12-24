import { defineConfig } from "drizzle-kit";

/*
 * npm run db:migrate
 * - With DATABASE_URL: migrates the hosted Postgres (do this before each deploy that adds a migration).
 * - Without it: migrates the local PGlite database in .data/pglite. The app also does this by itself.
 */
const url = process.env.DATABASE_URL;

export default url
  ? defineConfig({
      dialect: "postgresql",
      schema: "./lib/server/db/schema.ts",
      out: "./drizzle",
      dbCredentials: { url },
      strict: true,
    })
  : defineConfig({
      dialect: "postgresql",
      driver: "pglite",
      schema: "./lib/server/db/schema.ts",
      out: "./drizzle",
      dbCredentials: { url: process.env.PGLITE_DIR || "./.data/pglite" },
      strict: true,
    });
