import { z } from "zod";

export const EstateSchema = z.object({
  id: z.number().int(),
  slug: z.string().min(1),
  name: z.string().min(1),
  location: z.string().nullable(),
  min_sqm: z.number().int().nullable(),
  max_sqm: z.number().int().nullable(),
  status: z.enum(["selling", "sold_out"]),
  price_from_ngn: z.number().int().nullable(),
  image: z.string().nullable(),
  image_alt: z.string().nullable(),
  sort_order: z.number().int(),
});

export const EstateListSchema = z.object({ data: z.array(EstateSchema) });

export type Estate = z.infer<typeof EstateSchema>;

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatPrice(estate: Pick<Estate, "price_from_ngn">): string {
  return estate.price_from_ngn == null
    ? "Price on request"
    : `From ${naira.format(estate.price_from_ngn)}`;
}

export function formatSize(estate: Pick<Estate, "min_sqm" | "max_sqm">): string | null {
  const { min_sqm: min, max_sqm: max } = estate;
  if (min != null && max != null) return min === max ? `${min} sqm` : `${min} to ${max} sqm`;
  if (min != null) return `From ${min} sqm`;
  if (max != null) return `Up to ${max} sqm`;
  return null;
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** "Two estates are selling now", kept true when the number of estates changes. */
export function sellingHeading(count: number): string {
  const word = WORDS[count] ?? String(count);
  return count === 1 ? `${word} estate is selling now` : `${word} estates are selling now`;
}
