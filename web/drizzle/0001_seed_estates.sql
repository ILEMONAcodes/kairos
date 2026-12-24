-- Seed the four estates with only the facts Kairos has supplied.
-- Prices, and the location and sizes of the sold-out estates, stay empty until Kairos provides them.
-- Keep in step with lib/seed-estates.ts (the page's fallback copy).
INSERT INTO "estates" ("id", "slug", "name", "location", "min_sqm", "max_sqm", "status", "price_from_ngn", "image", "image_alt", "sort_order") VALUES
  (1, 'primecity-ilorin', 'PrimeCity Ilorin', 'Oke-Ose, Ilorin', 150, 450, 'selling', NULL, '/images/primecity.jpg', 'Two members of the Kairos team looking out over an estate', 1),
  (2, 'abike-garden', 'Àbíké Garden', 'Laduba-Afon', 300, 450, 'selling', NULL, '/images/abike.jpg', 'A Kairos team member handing a document pack to a new plot owner on site', 2),
  (3, 'the-kairos-estate', 'The Kairos Estate', NULL, NULL, NULL, 'sold_out', NULL, NULL, NULL, 3),
  (4, 'kairos-estate-ii', 'Kairos Estate II', NULL, NULL, NULL, 'sold_out', NULL, NULL, NULL, 4);
--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('estates', 'id'), (SELECT MAX("id") FROM "estates"));
