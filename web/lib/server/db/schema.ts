import { sql } from "drizzle-orm";
import {
  bigint,
  bigserial,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const estateStatus = pgEnum("estate_status", ["selling", "sold_out"]);
export const inspectionStatus = pgEnum("inspection_status", [
  "new",
  "confirmed",
  "done",
  "cancelled",
]);

export const estates = pgTable(
  "estates",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    // Nullable as well: Kairos has not supplied these for the sold-out estates.
    location: varchar("location", { length: 160 }),
    minSqm: integer("min_sqm"),
    maxSqm: integer("max_sqm"),
    status: estateStatus("status").notNull(),
    priceFromNgn: bigint("price_from_ngn", { mode: "number" }),
    image: varchar("image", { length: 255 }),
    imageAlt: varchar("image_alt", { length: 255 }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    check("sqm_range", sql`${t.minSqm} IS NULL OR ${t.maxSqm} IS NULL OR ${t.minSqm} <= ${t.maxSqm}`),
    check("price_positive", sql`${t.priceFromNgn} IS NULL OR ${t.priceFromNgn} > 0`),
  ],
);

export const inspectionRequests = pgTable(
  "inspection_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fullName: varchar("full_name", { length: 100 }).notNull(),
    phoneE164: varchar("phone_e164", { length: 16 }).notNull(),
    // Null means "Show me both".
    estateId: integer("estate_id").references(() => estates.id, { onDelete: "restrict" }),
    preferredDate: date("preferred_date", { mode: "string" }).notNull(),
    status: inspectionStatus("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // Set once the company email is sent. Null means the email still has to go out.
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
  },
  (t) => [
    index("ix_inspection_requests_dedupe").on(t.phoneE164, t.preferredDate, t.estateId, t.createdAt),
  ],
);

/** Booking attempts per visitor, for the rate limit. Only a keyed hash of the IP address is kept. */
export const bookingAttempts = pgTable(
  "booking_attempts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    ipHash: varchar("ip_hash", { length: 64 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("ix_booking_attempts_ip_time").on(t.ipHash, t.createdAt)],
);

export type EstateRow = typeof estates.$inferSelect;
export type InspectionRow = typeof inspectionRequests.$inferSelect;
