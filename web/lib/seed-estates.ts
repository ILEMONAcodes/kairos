import type { Estate } from "./estate-types";

/**
 * Local copy of the seed data in drizzle/0001_seed_estates.sql. The page falls
 * back to it when the database cannot be reached, so it never breaks.
 * Keep the two in step.
 */
export const SEED_ESTATES: readonly Estate[] = [
  {
    id: 1,
    slug: "primecity-ilorin",
    name: "PrimeCity Ilorin",
    location: "Oke-Ose, Ilorin",
    min_sqm: 150,
    max_sqm: 450,
    status: "selling",
    price_from_ngn: null,
    image: "/images/primecity.jpg",
    image_alt: "Two members of the Kairos team looking out over an estate",
    sort_order: 1,
  },
  {
    id: 2,
    slug: "abike-garden",
    name: "Àbíké Garden",
    location: "Laduba-Afon",
    min_sqm: 300,
    max_sqm: 450,
    status: "selling",
    price_from_ngn: null,
    image: "/images/abike.jpg",
    image_alt: "A Kairos team member handing a document pack to a new plot owner on site",
    sort_order: 2,
  },
  {
    id: 3,
    slug: "the-kairos-estate",
    name: "The Kairos Estate",
    location: null,
    min_sqm: null,
    max_sqm: null,
    status: "sold_out",
    price_from_ngn: null,
    image: null,
    image_alt: null,
    sort_order: 3,
  },
  {
    id: 4,
    slug: "kairos-estate-ii",
    name: "Kairos Estate II",
    location: null,
    min_sqm: null,
    max_sqm: null,
    status: "sold_out",
    price_from_ngn: null,
    image: null,
    image_alt: null,
    sort_order: 4,
  },
];
