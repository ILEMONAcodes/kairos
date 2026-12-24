import { cacheLife } from "next/cache";
import type { Estate } from "./estate-types";
import { SEED_ESTATES } from "./seed-estates";
import { getDb } from "./server/db/client";
import { listEstates } from "./server/estates";

export type EstateResult = { estates: Estate[]; source: "database" | "fallback" };

/**
 * Estates for the homepage, read in a Server Component. Cached for an hour.
 * If the database cannot be reached, the typed seed copy is used and cached
 * for a few minutes only, so the page recovers soon after the database does.
 */
export async function getEstates(): Promise<EstateResult> {
  "use cache";
  try {
    const list = await listEstates(await getDb());
    if (list.length > 0) {
      cacheLife("hours");
      return { estates: list, source: "database" };
    }
  } catch (err) {
    const reason = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    console.warn(`[kairos] Database unreachable (${reason}); showing the local estate list`);
  }
  cacheLife("minutes");
  return { estates: [...SEED_ESTATES], source: "fallback" };
}
