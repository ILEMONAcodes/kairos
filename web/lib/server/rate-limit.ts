import { createHmac } from "node:crypto";
import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import type { Db } from "./db/client";
import { bookingAttempts } from "./db/schema";

export const RATE_LIMIT = {
  get requests() {
    return Number(process.env.RATE_LIMIT_REQUESTS ?? 5);
  },
  get windowMinutes() {
    return Number(process.env.RATE_LIMIT_WINDOW_MINUTES ?? 10);
  },
};

let warnedNoSecret = false;

/** Keyed hash, so the stored value cannot be turned back into an IP address without the secret. */
function hashIp(ip: string): string {
  let secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) {
    if (!warnedNoSecret) {
      console.warn("[kairos] RATE_LIMIT_SECRET is not set; using a development value");
      warnedNoSecret = true;
    }
    secret = "development-only-secret";
  }
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/**
 * Records a booking attempt and says whether it is over the limit. Kept in
 * Postgres so the limit holds across every server instance.
 * Returns null when allowed, or the seconds to wait.
 */
export async function checkBookingRate(db: Db, ip: string): Promise<number | null> {
  const ipHash = hashIp(ip);
  const windowStart = sql`now() - make_interval(mins => ${RATE_LIMIT.windowMinutes})`;
  await db.insert(bookingAttempts).values({ ipHash });
  const [row] = await db
    .select({ hits: count(), oldest: sql<string>`min(${bookingAttempts.createdAt})` })
    .from(bookingAttempts)
    .where(and(eq(bookingAttempts.ipHash, ipHash), gte(bookingAttempts.createdAt, windowStart)));
  if (!row || row.hits <= RATE_LIMIT.requests) return null;
  const oldest = new Date(row.oldest).getTime();
  const resetAt = oldest + RATE_LIMIT.windowMinutes * 60_000;
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
}

/** Removes attempts older than a day. Run after responses, now and then. */
export async function pruneBookingAttempts(db: Db): Promise<void> {
  await db.delete(bookingAttempts).where(lt(bookingAttempts.createdAt, sql`now() - interval '1 day'`));
}
