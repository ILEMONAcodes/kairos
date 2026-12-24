import { asc, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { lagosToday } from "@/lib/booking";
import { createInspection, type BookingOutcome } from "@/lib/server/bookings";
import { closeDb, getDb } from "@/lib/server/db/client";
import { bookingAttempts, inspectionRequests } from "@/lib/server/db/schema";
import { listEstates, findEstate } from "@/lib/server/estates";

vi.mock("@/lib/server/mailer", () => ({
  mailConfigured: () => true,
  sendBookingEmail: vi.fn(async () => {}),
}));
const mailer = await import("@/lib/server/mailer");
const sendBookingEmail = vi.mocked(mailer.sendBookingEmail);

const db = await getDb();

function daysFromToday(n: number): string {
  const d = new Date(`${lagosToday()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Runs a booking and then every task it deferred, as `after` would. The
 * random rate-limit cleanup is off unless a test asks for it, so `deferred`
 * counts the email task only.
 */
async function book(
  body: Record<string, unknown>,
  ip: string | null = "203.0.113.10",
  pruneChance = 0,
) {
  const tasks: (() => Promise<void>)[] = [];
  const outcome = await createInspection(body, { db, ip, defer: (t) => tasks.push(t), pruneChance });
  for (const t of tasks) await t();
  return { outcome, deferred: tasks.length };
}

const valid = () => ({
  full_name: "  Adaeze   Okafor ",
  phone: "0803 123 4567",
  estate: "primecity-ilorin",
  preferred_date: daysFromToday(3),
  website: "",
});

async function rows() {
  return db
    .select({
      id: inspectionRequests.id,
      full_name: inspectionRequests.fullName,
      phone_e164: inspectionRequests.phoneE164,
      estate_id: inspectionRequests.estateId,
      preferred_date: inspectionRequests.preferredDate,
      status: inspectionRequests.status,
      notified_at: inspectionRequests.notifiedAt,
    })
    .from(inspectionRequests)
    .orderBy(asc(inspectionRequests.createdAt));
}

function fieldError(outcome: BookingOutcome, field: string): string | undefined {
  return outcome.ok ? undefined : outcome.body.error.fields?.[field];
}

beforeEach(async () => {
  await db.execute(sql`TRUNCATE inspection_requests, booking_attempts`);
  sendBookingEmail.mockReset();
  sendBookingEmail.mockResolvedValue(undefined);
});

afterAll(async () => {
  await closeDb();
});

describe("estates", () => {
  it("lists the four seeded estates in order and filters by status", async () => {
    const all = await listEstates(db);
    expect(all.map((e) => e.slug)).toEqual([
      "primecity-ilorin",
      "abike-garden",
      "the-kairos-estate",
      "kairos-estate-ii",
    ]);
    expect((await listEstates(db, "sold_out")).map((e) => e.name)).toEqual([
      "The Kairos Estate",
      "Kairos Estate II",
    ]);
    const abike = await findEstate(db, "abike-garden");
    expect(abike).toMatchObject({ name: "Àbíké Garden", min_sqm: 300, max_sqm: 450, price_from_ngn: null });
    expect(await findEstate(db, "nope")).toBeNull();
  });
});

describe("valid bookings", () => {
  it("saves the booking with an E.164 number, returns only an id, then emails", async () => {
    const { outcome, deferred } = await book(valid());
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(Object.keys(outcome)).toEqual(["ok", "id", "created"]);

    const [row] = await rows();
    expect(row).toMatchObject({
      id: outcome.id,
      full_name: "Adaeze Okafor",
      phone_e164: "+2348031234567",
      estate_id: 1,
      status: "new",
    });
    expect(deferred).toBe(1);
    expect(sendBookingEmail).toHaveBeenCalledOnce();
    expect(sendBookingEmail.mock.calls[0][0]).toMatchObject({ requestId: outcome.id, estateName: "PrimeCity Ilorin" });
    expect(row.notified_at).not.toBeNull();
  });

  it("accepts valid international numbers", async () => {
    const { outcome } = await book({ ...valid(), phone: "+44 20 7946 0958" });
    expect(outcome.ok).toBe(true);
    expect((await rows())[0].phone_e164).toBe("+442079460958");
  });

  it("accepts today in Lagos", async () => {
    const { outcome } = await book({ ...valid(), preferred_date: lagosToday() });
    expect(outcome.ok).toBe(true);
  });

  it('stores "Show me both" as no estate', async () => {
    const { outcome } = await book({ ...valid(), estate: "" });
    expect(outcome.ok).toBe(true);
    expect((await rows())[0].estate_id).toBeNull();
  });
});

describe("rejected bookings", () => {
  it.each(["12345", "080312", "not a number", "+1 555 0100"])("rejects the phone number %s", async (phone) => {
    const { outcome } = await book({ ...valid(), phone });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.status).toBe(422);
    expect(outcome.body.error.code).toBe("validation_error");
    expect(fieldError(outcome, "phone")).toBe("Enter a valid phone number");
    expect(await rows()).toHaveLength(0);
  });

  it("rejects a past date", async () => {
    const { outcome } = await book({ ...valid(), preferred_date: daysFromToday(-1) });
    expect(fieldError(outcome, "preferred_date")).toBe("Choose today or a later day");
    expect(await rows()).toHaveLength(0);
  });

  it("rejects a sold-out estate", async () => {
    const { outcome } = await book({ ...valid(), estate: "the-kairos-estate" });
    expect(!outcome.ok && outcome.status).toBe(422);
    expect(fieldError(outcome, "estate")).toBe("This estate is sold out. Choose another estate");
    expect(await rows()).toHaveLength(0);
  });

  it("rejects an unknown estate", async () => {
    const { outcome } = await book({ ...valid(), estate: "atlantis" });
    expect(fieldError(outcome, "estate")).toBe("Choose an estate from the list");
  });

  it("checks the name: trimmed, 2 to 100 characters", async () => {
    expect(fieldError((await book({ ...valid(), full_name: "  A " })).outcome, "full_name")).toBe(
      "Enter your full name",
    );
    expect(fieldError((await book({ ...valid(), full_name: "x".repeat(101) })).outcome, "full_name")).toBe(
      "Use 100 characters or fewer",
    );
    expect(await rows()).toHaveLength(0);
  });

  it("reports every bad field at once in the shared error format", async () => {
    const { outcome } = await book({ full_name: "", phone: "", preferred_date: "soon" });
    expect(outcome).toMatchObject({
      ok: false,
      status: 422,
      body: {
        error: {
          code: "validation_error",
          message: "Check the highlighted fields.",
          fields: {
            full_name: "Enter your full name",
            phone: "Enter your phone number",
            preferred_date: "Choose a day",
          },
        },
      },
    });
  });
});

describe("duplicates", () => {
  it("treats the same phone, estate and day within 10 minutes as the same request", async () => {
    const first = await book(valid());
    const second = await book({ ...valid(), phone: "+234 803 123 4567", full_name: "Adaeze O." });
    expect(first.outcome.ok && second.outcome.ok).toBe(true);
    if (!first.outcome.ok || !second.outcome.ok) return;
    expect(second.outcome.id).toBe(first.outcome.id);
    expect(await rows()).toHaveLength(1);
    expect(sendBookingEmail).toHaveBeenCalledOnce();
  });

  it("keeps simultaneous duplicates to one row", async () => {
    const results = await Promise.all([book(valid(), "203.0.113.1"), book(valid(), "203.0.113.2")]);
    const ids = results.map((r) => (r.outcome.ok ? r.outcome.id : null));
    expect(ids[0]).not.toBeNull();
    expect(ids[1]).toBe(ids[0]);
    expect(await rows()).toHaveLength(1);
  });

  it("saves a new request after the 10 minutes, or for another day or estate", async () => {
    await book(valid());
    await db.execute(sql`UPDATE inspection_requests SET created_at = now() - interval '11 minutes'`);
    await book(valid());
    await book({ ...valid(), preferred_date: daysFromToday(4) });
    await book({ ...valid(), estate: "abike-garden" });
    expect(await rows()).toHaveLength(4);
  });
});

describe("honeypot", () => {
  it("answers like a success but saves and sends nothing", async () => {
    const { outcome, deferred } = await book({ ...valid(), website: "https://spam.example" });
    expect(outcome.ok).toBe(true);
    expect(await rows()).toHaveLength(0);
    expect(deferred).toBe(0);
    expect(sendBookingEmail).not.toHaveBeenCalled();
  });
});

describe("email failure", () => {
  it("keeps the booking, logs the failure without personal details, and leaves it marked unsent", async () => {
    sendBookingEmail.mockRejectedValueOnce(Object.assign(new Error("Connection refused"), { name: "SmtpError" }));
    const logged: string[] = [];
    const spies = (["error", "warn", "info", "log"] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
        logged.push(args.map(String).join(" "));
      }),
    );
    try {
      const { outcome } = await book(valid());
      expect(outcome.ok).toBe(true);
      const [row] = await rows();
      expect(row.notified_at).toBeNull();
      expect(logged.some((l) => l.includes("Booking email failed") && l.includes(row.id))).toBe(true);
      const all = logged.join("\n");
      expect(all).not.toContain("Adaeze");
      expect(all).not.toContain("Okafor");
      expect(all).not.toContain("8031234567");
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });
});

describe("rate limit", () => {
  it("allows 5 attempts per IP in 10 minutes, then answers 429 with Retry-After", async () => {
    for (let i = 0; i < 5; i++) {
      const { outcome } = await book({ ...valid(), preferred_date: daysFromToday(i + 1) }, "198.51.100.7");
      expect(outcome.ok).toBe(true);
    }
    const { outcome } = await book({ ...valid(), preferred_date: daysFromToday(9) }, "198.51.100.7");
    expect(outcome).toMatchObject({ ok: false, status: 429, body: { error: { code: "rate_limited" } } });
    expect(!outcome.ok && outcome.retryAfter).toBeGreaterThan(0);

    // Another visitor is not affected, and no IP address is stored in clear.
    expect((await book(valid(), "198.51.100.8")).outcome.ok).toBe(true);
    const stored = await db.select({ ipHash: bookingAttempts.ipHash }).from(bookingAttempts);
    expect(stored.length).toBeGreaterThan(0);
    expect(stored.every((r) => /^[0-9a-f]{64}$/.test(r.ipHash))).toBe(true);
  });

  it("clears attempts older than a day in the background", async () => {
    await db.insert(bookingAttempts).values([
      { ipHash: "a".repeat(64), createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) },
      { ipHash: "b".repeat(64), createdAt: new Date(Date.now() - 60 * 60 * 1000) },
    ]);
    const { outcome, deferred } = await book(valid(), "198.51.100.9", 1);
    expect(outcome.ok).toBe(true);
    expect(deferred).toBe(2); // the cleanup and the email
    const left = (await db.select({ ipHash: bookingAttempts.ipHash }).from(bookingAttempts)).map(
      (r) => r.ipHash,
    );
    expect(left).toHaveLength(2); // the recent row and this booking's attempt
    expect(left).toContain("b".repeat(64));
    expect(left).not.toContain("a".repeat(64));
  });
});
