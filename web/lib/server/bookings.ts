import { randomUUID } from "node:crypto";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { lagosToday, type ApiError } from "../booking";
import type { Db } from "./db/client";
import { estates, inspectionRequests } from "./db/schema";
import { mailConfigured, sendBookingEmail, type BookingNotice } from "./mailer";
import { toE164 } from "./phone";
import { checkBookingRate, pruneBookingAttempts } from "./rate-limit";

export const DUPLICATE_WINDOW_MINUTES = 10;

/** The server's own checks. The browser runs lighter ones; these have the final word. */
const InspectionInput = z.object({
  full_name: z
    .string({ error: "Enter your full name" })
    .transform((v) => v.replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(2, "Enter your full name")
        .max(100, "Use 100 characters or fewer")
        .regex(/^[^\u0000-\u001f\u007f]+$/, "Enter your full name"),
    ),
  phone: z
    .string({ error: "Enter your phone number" })
    .trim()
    .min(1, "Enter your phone number")
    .max(32, "Enter a valid phone number")
    .transform((v, ctx) => {
      const e164 = toE164(v);
      if (!e164) {
        ctx.addIssue({ code: "custom", message: "Enter a valid phone number" });
        return z.NEVER;
      }
      return e164;
    }),
  /** An estate slug; empty or missing means "Show me both". */
  estate: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => v || null),
  preferred_date: z
    .string({ error: "Choose a day" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day")
    .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)), "Choose a day")
    .refine((d) => d >= lagosToday(), "Choose today or a later day"),
  /** Honeypot. People never see it, so anything in it means a bot. */
  website: z.string().max(200).optional().default(""),
});

export type BookingOutcome =
  | { ok: true; id: string; created: boolean }
  | { ok: false; status: number; body: ApiError; retryAfter?: number };

export type BookingContext = {
  db: Db;
  /** Visitor's IP address, or null if it could not be found. */
  ip: string | null;
  /** Schedules work after the response: `after` from next/server in the app. */
  defer: (task: () => Promise<void>) => void;
  /**
   * Share of requests that also clear rate-limit rows older than a day.
   * Default 0.05: often enough to keep the table small without a cron job.
   */
  pruneChance?: number;
};

function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
  retryAfter?: number,
): BookingOutcome {
  return {
    ok: false,
    status,
    body: { error: { code, message, ...(fields ? { fields } : {}) } },
    ...(retryAfter ? { retryAfter } : {}),
  };
}

const log = {
  info: (msg: string) => console.info(`[kairos] ${msg}`),
  warn: (msg: string) => console.warn(`[kairos] ${msg}`),
  error: (msg: string) => console.error(`[kairos] ${msg}`),
};

/** Sends the company email and records that it went. Never throws: the booking is already saved. */
async function notify(db: Db, notice: BookingNotice): Promise<void> {
  if (!mailConfigured()) {
    log.warn(`Email is not configured; booking ${notice.requestId} saved without an email`);
    return;
  }
  try {
    await sendBookingEmail(notice);
    await db
      .update(inspectionRequests)
      .set({ notifiedAt: sql`now()` })
      .where(eq(inspectionRequests.id, notice.requestId));
    log.info(`Booking email sent for ${notice.requestId}`);
  } catch (err) {
    // Type only: mail server messages can echo addresses or content. Never the name or phone.
    log.error(`Booking email failed for ${notice.requestId}: ${err instanceof Error ? err.name : "Error"}`);
  }
}

/**
 * Validates and saves an inspection request, then emails the company after
 * the response. Names and phone numbers are never written to the logs.
 */
export async function createInspection(raw: unknown, ctx: BookingContext): Promise<BookingOutcome> {
  const { db } = ctx;

  // Rate limit first, so invalid and bot requests count too.
  if (ctx.ip) {
    const wait = await checkBookingRate(db, ctx.ip);
    if (Math.random() < (ctx.pruneChance ?? 0.05)) {
      ctx.defer(() => pruneBookingAttempts(db).catch(() => {}));
    }
    if (wait !== null) {
      return fail(
        429,
        "rate_limited",
        "Too many requests. Please wait a few minutes and try again.",
        undefined,
        wait,
      );
    }
  } else {
    log.warn("Visitor IP address not found; rate limit skipped. Check CLIENT_IP_HEADER / TRUSTED_PROXY_HOPS");
  }

  const parsed = InspectionInput.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && key !== "website" && !fields[key]) fields[key] = issue.message;
    }
    if (Object.keys(fields).length === 0) return fail(400, "bad_request", "The request could not be read.");
    return fail(422, "validation_error", "Check the highlighted fields.", fields);
  }
  const input = parsed.data;

  // Honeypot filled: answer like a success, save nothing, send nothing.
  if (input.website) {
    log.info("Honeypot triggered; request discarded");
    return { ok: true, id: randomUUID(), created: false };
  }

  let estate: { id: number; name: string; status: "selling" | "sold_out" } | undefined;
  if (input.estate) {
    [estate] = await db
      .select({ id: estates.id, name: estates.name, status: estates.status })
      .from(estates)
      .where(eq(estates.slug, input.estate))
      .limit(1);
    if (!estate) {
      return fail(422, "validation_error", "Check the highlighted fields.", {
        estate: "Choose an estate from the list",
      });
    }
    if (estate.status === "sold_out") {
      return fail(422, "validation_error", "Check the highlighted fields.", {
        estate: "This estate is sold out. Choose another estate",
      });
    }
  }
  const estateId = estate?.id ?? null;

  const result = await db.transaction(async (tx) => {
    // Serialise requests for the same phone, estate and day, so two quick
    // submissions cannot both pass the duplicate check.
    const key = `${input.phone}|${estateId ?? "both"}|${input.preferred_date}`;
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`);

    const [existing] = await tx
      .select({ id: inspectionRequests.id })
      .from(inspectionRequests)
      .where(
        and(
          eq(inspectionRequests.phoneE164, input.phone),
          sql`${inspectionRequests.estateId} IS NOT DISTINCT FROM ${estateId}::integer`,
          eq(inspectionRequests.preferredDate, input.preferred_date),
          gte(
            inspectionRequests.createdAt,
            sql`now() - make_interval(mins => ${DUPLICATE_WINDOW_MINUTES})`,
          ),
        ),
      )
      .orderBy(desc(inspectionRequests.createdAt))
      .limit(1);
    if (existing) return { id: existing.id, created: false };

    const [row] = await tx
      .insert(inspectionRequests)
      .values({
        fullName: input.full_name,
        phoneE164: input.phone,
        estateId,
        preferredDate: input.preferred_date,
      })
      .returning({ id: inspectionRequests.id });
    return { id: row.id, created: true };
  });

  if (!result.created) {
    // The same request again within the window: same answer, no new row, no second email.
    return { ok: true, id: result.id, created: false };
  }

  // Saved first; the email goes after the response.
  log.info(`Inspection request ${result.id} saved`);
  ctx.defer(() =>
    notify(db, {
      requestId: result.id,
      fullName: input.full_name,
      phoneE164: input.phone,
      estateName: estate?.name ?? null,
      preferredDate: input.preferred_date,
    }),
  );
  return { ok: true, id: result.id, created: true };
}
