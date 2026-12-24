import { asc, eq } from "drizzle-orm";
import type { Estate } from "../estate-types";
import type { Db } from "./db/client";
import { estates, type EstateRow } from "./db/schema";

export function toEstate(row: EstateRow): Estate {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    location: row.location,
    min_sqm: row.minSqm,
    max_sqm: row.maxSqm,
    status: row.status,
    price_from_ngn: row.priceFromNgn,
    image: row.image,
    image_alt: row.imageAlt,
    sort_order: row.sortOrder,
  };
}

export async function listEstates(db: Db, status?: Estate["status"]): Promise<Estate[]> {
  const rows = await db
    .select()
    .from(estates)
    .where(status ? eq(estates.status, status) : undefined)
    .orderBy(asc(estates.sortOrder), asc(estates.id));
  return rows.map(toEstate);
}

export async function findEstate(db: Db, slug: string): Promise<Estate | null> {
  const [row] = await db.select().from(estates).where(eq(estates.slug, slug)).limit(1);
  return row ? toEstate(row) : null;
}
