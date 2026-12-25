# Kairos Realty homepage

The homepage for Kairos Realty Development Limited (Ilorin, Nigeria), built from
`design/homepage-source.html`. Everything is one Next.js app in `web/`: the page,
the estates and booking API, and the database code.

```
PROMPT.md        the brief
design/          approved design (source of truth) and screenshots
images/          photos supplied by Kairos (copied into web/public/images)
web/             the Next.js app
  app/             homepage, the PrimeCity page (estates/[slug]), API routes, metadata,
                   sitemap, robots, Open Graph image
  components/      page sections
  lib/             shared code; lib/server/ is server only (database, email, rate limit)
  drizzle/         database migrations, including the four seed estates
  tests/           unit tests (Vitest)
  e2e/             booking and estate page tests (Playwright)
```

## Run it on your computer

You need Node.js 20.9 or later (tested on 24.13.1) and npm. You do not need a database
server.

```bash
cd web
npm install
cp .env.example .env.local
# In .env.local, set RATE_LIMIT_SECRET to the output of: openssl rand -hex 32
npm run dev
```

Open http://localhost:3000.

When `DATABASE_URL` is empty, the app uses PGlite, a Postgres that runs inside Node. It
keeps its data in `web/.data/pglite`, creates the tables and adds the four estates the
first time it starts. Delete `web/.data/` to start again with an empty database.

Only one process can open `web/.data/pglite` at a time. Stop `npm run dev` before you
run `npm run build` or `npm start`, or give one of them another folder, for example
`PGLITE_DIR=.data/other npm start`.

Booking emails are off until `SMTP_HOST` is set. Bookings are still saved.

## Checks

Run these from `web/`:

```bash
npm run typecheck   # route types, then TypeScript in strict mode
npm run lint        # ESLint
npm test            # 25 unit tests on an in-memory database
npm run build       # production build
npm run test:e2e    # builds, starts on port 3200, books an inspection in Chrome
npm run check       # typecheck, lint, unit tests and build together
```

The Playwright test uses the Google Chrome installed on your computer (no browser
download) and an in-memory database, so it never touches `.data/pglite`.

The unit tests cover:
- the estates list and its status filter;
- valid bookings stored as E.164 (Nigerian and international numbers);
- bad phone numbers, past dates (Lagos time), sold-out and unknown estates, and name length;
- the error format;
- duplicates (sequential, simultaneous, and after 10 minutes);
- the honeypot;
- a failed email, which keeps the booking and writes no personal data to the log;
- the rate limit and its background cleanup;
- the form's own checks in the browser.

## API

| Method and path | What it does |
|---|---|
| `GET /api/v1/estates` | All estates. Optional `?status=selling` or `?status=sold_out` |
| `GET /api/v1/estates/{slug}` | One estate, or 404 |
| `POST /api/v1/inspections` | Books an inspection. Returns `201 {"id": "<uuid>"}` and nothing else about the person |
| `GET /health` | `{"status":"ok","database":"ok"}`, or 503 if the database does not answer |

Every error has the same shape:

```json
{ "error": { "code": "validation_error", "message": "Check the highlighted fields.",
             "fields": { "phone": "Enter a valid phone number" } } }
```

Booking rules (enforced in `web/lib/server/bookings.ts`):
- **Name:** 2 to 100 characters, trimmed.
- **Phone:** parsed with Nigeria as the default region; any valid international number works; stored as E.164.
- **Date:** today or later in Africa/Lagos time.
- **Estate:** sold-out estates are refused. An empty estate means "Show me both".
- **Duplicates:** the same phone, estate and date within 10 minutes returns the first request's id.
- **Spam:** a hidden honeypot field, and 5 attempts per IP address per 10 minutes. The IP address is stored only as a keyed hash.
- **Order:** the booking is saved first; the email goes after the response.
- **Logs:** names and phone numbers are never written to them.
- **Origin:** the API accepts posts only from the site's own origin.

The form also works without JavaScript: the browser posts it to the same route, which
answers with a plain confirmation or error page.

## Deploy

You deploy one Next.js app and connect it to a hosted Postgres database.

1. **Create the database.** Neon and Supabase both work. Copy the pooled connection
   string. The app turns off prepared statements, so poolers in transaction mode are fine.
2. **Create the tables and the four estates.** Run this once, and again after any
   schema change:
   ```bash
   cd web
   DATABASE_URL="postgres://…" npm run db:migrate
   ```
   After changing `lib/server/db/schema.ts`, run `npm run db:generate` to write the new
   migration file first.
3. **Create the app.** On Vercel, import the project and set the Root Directory to `web`.
   Any Node host that runs `npm run build` and then `npm start` also works.
4. **Set the environment variables.** `web/.env.example` explains each one. The essentials:
   - `DATABASE_URL`: required on Vercel and on any host whose disk is temporary.
   - `SITE_URL`: the site's live address, starting with `https://`.
   - `RATE_LIMIT_SECRET`: from `openssl rand -hex 32`.
   - `CLIENT_IP_HEADER`: `x-real-ip` on Vercel, `cf-connecting-ip` behind Cloudflare.
     Elsewhere, leave it empty and set `TRUSTED_PROXY_HOPS` to the number of proxies in
     front of the app.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `MAIL_FROM`: for booking emails.
   - The `KAIROS_*` and footer variables (see "Before launch").
5. **Redeploy after changing any `KAIROS_*` or footer variable.** The homepage
   is built ahead of time. Changes to the `estates` table appear on their own within an
   hour.

### Reading bookings

There is no admin page. Each booking is emailed to `BOOKING_NOTIFY_EMAIL` (or
`KAIROS_EMAIL`). Every booking is also in the `inspection_requests` table, which you can
open in the Neon or Supabase table editor.

The email is sent after the response. If sending fails, or the server stops first, the
booking is kept and `notified_at` stays empty. This query lists the bookings that were
never emailed:

```sql
SELECT r.id, r.created_at, r.full_name, r.phone_e164, e.name AS estate, r.preferred_date
FROM inspection_requests r
LEFT JOIN estates e ON e.id = r.estate_id
WHERE r.notified_at IS NULL
ORDER BY r.created_at;
```

### Changing estates

Edit the rows of the `estates` table: `price_from_ngn`, `status` (`selling` or
`sold_out`), sizes, `image` and `image_alt`. Images must be files under
`web/public/images/`, referenced as `/images/name.jpg`.

An estate gets its own page, and photos that swipe on its card, when it has an entry
in `web/lib/estate-pages.ts` with the same slug. Only PrimeCity Ilorin has one. The
page takes its name, location, sizes, price and status from the `estates` table, and
its tagline, lines and photos from that file. Estates without an entry keep a single
photo, and their card goes to the booking form.

## Before launch

Kairos has not supplied these yet. Until each one is set, the page shows the fallback
listed here. It never shows a made-up value or square brackets.

| Missing | Where to set it | Shown until then |
|---|---|---|
| Prices for PrimeCity Ilorin and Àbíké Garden | `estates.price_from_ngn` | "Price on request" |
| Phone number | `KAIROS_PHONE` | Phone row hidden |
| WhatsApp number | `KAIROS_WHATSAPP` (empty uses `KAIROS_PHONE`) | WhatsApp button hidden |
| Full office address | `KAIROS_OFFICE_ADDRESS` | "Ilorin, Kwara State" |
| Confirmation of the email address | `KAIROS_EMAIL` | Kairosrealtydevelopment@gmail.com |
| Partnership page | `PARTNERSHIP_URL` | Footer link hidden |
| Careers page | `CAREERS_URL` | Footer link hidden |
| Blog page | `BLOG_URL` | Footer link hidden |
| Email account for booking notices | `SMTP_*`, `BOOKING_NOTIFY_EMAIL` | Bookings saved, no email |
| Location, sizes and photos of The Kairos Estate and Kairos Estate II | `estates` table | Listed as sold out without them |
| The live web address | `SITE_URL` | Metadata and sitemap point at localhost |

Kairos must also approve or provide the following:

- [ ] **Approve the sentence "title checks completed before allocation".** It appears in
      the page description shown by search engines and link previews
      (`description` in `web/app/layout.tsx`). The hero no longer uses it.
- [ ] Confirm "2+ years", the one figure in the About section that is not counted from
      the estates list.
- [ ] Confirm that every photo in `images/`, the three hero photos, the hero clip and
      the seven PrimeCity pictures (the launch poster and six photos) are Kairos's own and
      approved for the website.
- [ ] **Approve the PrimeCity page's words.** The tagline "…where the smart city
      begins" and the four lines under it are copied from the PrimeCity billboard. The
      heading "Progress you can see, development you can trust" is the title of the
      "PROGRESS YOU CAN SEE…" photos. The plot size and "Four steps cut your key"
      sections are the homepage's own. The only words written for the page are the
      button "See the progress" and the fact labels taken from the estates list.
- [ ] **The billboard photo shows the number 0806 526 8240.** If that is the number for
      the website, set `KAIROS_PHONE` (and `KAIROS_WHATSAPP` if WhatsApp uses another
      number); the site does not take it from the photo.
- [ ] **The billboard photo has a word painted or blurred out before "ILORIN".** It is
      shown as supplied, as the card's second photo and first in the PrimeCity page's photo
      mosaic.
- [ ] **Confirm Kairos is happy to show the five newspapers' logos** in "In the press".
      Each card links to an article about Kairos, which is the usual way such logos are
      used, but the logos belong to the papers. They are in `web/public/images/press/`:
      Vanguard's from Wikimedia Commons, Leadership's from Wikipedia, and the other three
      from the papers' own websites.
- [ ] Send the logo as SVG. The favicon was cropped from `logo.png`.
- [ ] Say whether each estate's title type should be shown. It is not shown, because it
      was not supplied.
- [ ] Send any testimonials to be shown. None were supplied, so none were written.

## Where this differs from PROMPT.md

**Changed at the owner's request**
- One Next.js app instead of Next.js plus FastAPI. The form posts straight to a Next.js
  Route Handler, which runs the rules the prompt gave the FastAPI service. The API paths
  are those in the prompt. Because there is only one app, there is one `.env.example`.
- No `docker-compose.yml` and no local Postgres. Your computer and the tests use
  PGlite; production uses a hosted Postgres through `DATABASE_URL`.
- The hero's line under the headline reads "At Kairos, we believe in a new standard of
  trust in land ownership." in place of the prompt's line about plot sizes, title checks
  and payment plans. The page description for search engines still uses the prompt's
  line.
- The hero's still photo is replaced by a slideshow of Kairos's own pictures. In the
  design this spot holds one photo. In order:
  1. `hero-site-visit.jpg`, a team member and two others looking over cleared land.
  2. `hero-team-wave.jpg`, a smiling team member giving a peace sign. Shown from 641px
     wide only (see below).
  3. `hero-team-loader.jpg`, the team in high-visibility vests watching a wheel loader.
  4. `hero-loader.mp4`, a 4-second drone shot of the loader on cleared red earth.

  It then starts again from the first photo. The clip is cut from the first 4 seconds of
  `web/public/images/Kairos_tractor_clip.mp4` (33 MB, 1080p), where the loader is in
  plain view. That clip and the photos under the names Kairos sent them are kept out of
  the git repository (`web/.gitignore`); the site uses only the copies. It is 720p with no sound track, about 0.9 MB. The three photos are copies
  of three of the "PROGRESS YOU CAN SEE…" images: the plain one, "(1)" and "(8)". The
  Open Graph image and the structured data still use `hero.jpg`.
- **The name KAIROS stays in view on every photo.** Each photo's crop keeps the name
  printed on a vest whole and clear of the headline panel, checked at widths from 360px
  to 1920px. On phones the panel crosses the middle of the coin; from 641px it covers
  the coin's left side.
  - The site-visit photo is shifted to its left side from 641px. This also shows more of
    the cleared land on tablets and desktops.
  - The team-and-loader photo is zoomed in 1.2 times on phones, so the name on the
    right-hand vest sits above the panel.
  - The peace-sign photo is left out on phones. There the panel would cover either the
    man's face or the name on his chest: no crop shows both. Phones do not download it.
    A crop with his eyes above the panel and the name below it was tried; the owner
    asked to keep the photo off phones, as the panel covers his smile.
  - The clip has a KAIROS mark in its top-right corner, which the round coin cuts off.
    The loader and the mark are too far apart to fit in the coin together, so the clip
    is shown whole and the mark is not visible.

- **PrimeCity has its own card photos and page.** On the homepage, PrimeCity's card
  shows four pictures that swipe from right to left on their own, starting with the
  "Introducing PrimeCity" launch poster: `primecity-poster.jpg` (from "Welcome to a
  future-ready community…"), then `primecity-billboard.jpg` (from "If you don't prepare
  for the future…"), `primecity-loader.jpg` ("PROGRESS…(5)") and `primecity-cleared.jpg`
  ("PROGRESS…(6)"). "PROGRESS…(9)" is the same picture as "(5)", byte for byte, and the
  plain "PROGRESS…" photo is already in the hero, so neither is used again. Tapping the
  card opens `/estates/primecity-ilorin`. The page is in the sitemap and has its own
  title, description and link preview image (the poster). It is built from the
  homepage's own pieces, in this order:
  1. A navy top section like the homepage hero, with the gold curve under it: the name,
     the billboard's tagline in gold, the location, plot sizes and price as pills,
     "Book an inspection" and "See the progress" buttons, the cards' "Selling now" badge,
     and the launch poster, shown whole.
  2. The billboard's first line, "Buy where Ilorin is growing.", beside `primecity.jpg`
     in the About section's round photo with the gold ring, and the billboard's other
     three lines as cards with icons.
  3. "Progress you can see, development you can trust" over a mosaic of five photos:
     the billboard (wide), `primecity-team-loader.jpg` ("PROGRESS…(2)", wide), the loader
     ("(5)"), the cleared land ("(6)") and `primecity-team-close.jpg` ("(3)", wide). Each
     crop keeps the billboard's words and the KAIROS print on the vests in view, checked
     from 360px to 1920px.
  4. The homepage's "How big is your plot, really?" and "Four steps cut your key".
  5. The booking form, set to PrimeCity.
  - On the card the poster starts just below its top band (the Kairos logo and the
    @kairosng__ handle), so the "Selling now" badge never covers the logo, and its orange
    bottom line sits behind the card's white panel. "Introducing PrimeCity By Kairos"
    stays whole at every card width from 360px to 1920px. The whole poster, logo
    included, leads the PrimeCity page.
  - The billboard is cropped from the top right on the card, so "PrimeCity" and "By
    Kairos" stay whole at every card width from 360px to 1440px. On narrow cards the
    photo ends above the card's text.

- **The About section's round photo shows five photos and its ring turns.** In the
  design it holds one photo (`story.jpg`) and its gold ring draws in once. Now the photo
  changes as the circle moves up the screen: forwards when scrolling down, back when
  scrolling up. The ring is five gold arcs, one per photo, and turns once around as the
  circle passes, one arc per photo. In order:
  1. `hero-team-wave.jpg`, the smiling team member giving a peace sign ("PROGRESS…(8)").
  2. `primecity-team-loader.jpg`, the team in vests watching the loader ("(2)").
  3. `primecity.jpg`, two team members in Kairos caps.
  4. `primecity-team-close.jpg`, the team in vests beside the loader ("(3)").
  5. `story.jpg`, the design's photo.

  Each crop keeps a face or the KAIROS print inside the circle. Only the first also
  appears higher on the homepage, in the hero, and only from 641px wide. With reduced
  motion the photos change without fading and the ring stays still. The PrimeCity page's
  round photo is a single photo with the design's ring, as before.

- **"In the press" has five articles and a moving banner of the papers' logos.** The
  design had two cards (Leadership and Blueprint) without article links, beside the FAQ.
  Kairos supplied five articles, and each was checked to name Kairos Realty Development Limited and Maxwell
  David Taye. Leadership and Vanguard refuse automated readers, so those two were
  checked in the Internet Archive's copies of the same addresses. The press list and its
  links are in `web/lib/press.ts`, so the two `PRESS_*` variables are gone.
  - The section now has its own block under the FAQ, because five cards are much taller
    than three questions. The FAQ's heading moved to its left from 901px wide.
  - Under the heading, the five papers' logos move right to left in a banner that runs
    edge to edge. A mouse over it pauses it, and tapping it pauses or plays it, like the
    hero slideshow; the tap area is a checkbox named "Pause the moving logos", so it works
    from the keyboard and without JavaScript. With reduced motion the logos stand still.
    The logos load with the page at low priority, so none is blank as it slides in.
    The design has no moving banner and no arrow-less cards; both are at the owner's
    request.
  - **Logo sizes.** Matching heights would draw the long one-line logos big and the
    stacked Housing TV Africa logo tiny, so every logo covers the same area (6,500 px²):
    height = √(area ÷ width-to-height ratio). Then solid blocks of colour (BusinessDay,
    Blueprint) are drawn 10% smaller and Leadership's thin lettering 6% larger, because
    they look heavier or lighter than they are; Housing TV Africa, mostly light map, is
    8% smaller. From 641px wide they are Vanguard 173 × 37, BusinessDay 176 × 30,
    Leadership 190 × 38, Blueprint 183 × 29 and Housing TV Africa 98 × 56 px; phones
    draw them at 72%. The calculation is `logoSize` in `web/components/Press.tsx`, and
    the weights are in `web/lib/press.ts`.
  - The logos have a 4px rounded corner, so that the rectangular BusinessDay and
    Blueprint logos have no square corners.
  - Each card has the paper's name as a rounded tag, the month and year the article
    appeared, and its headline. There is no arrow: the whole card is the link to the
    article, and the headline is underlined while a mouse is over it.
  - Vanguard's profile of the CEO comes first and larger, on gold, with the words
    "Featured profile". Then BusinessDay, Leadership, Blueprint and Housing TV Africa, so
    the two Kwara investment headlines are not side by side.
  - The headlines are written as Kairos supplied them. The dates are those the articles
    show.

- **Sections glide into place as they come up the screen.** The design has no scroll
  effects. On both pages, headings glide in from the left, the text beside them and the
  FAQ items from the right, and cards, stat boxes, the "Four steps" tiles and the press
  cards rise one after another. The round About photo and the PrimeCity photo tiles zoom
  in, and the "Four steps" key slides in from the right like a key going into a lock.
  Each plays once, slowly: 1.5s to fade in and 1.8s to move, on a long gentle ease,
  however fast the visitor scrolls, starting once its top is 12% of the way up the
  screen, with 160ms between the cards of a row. The hero and the footer do not move, so
  the first photo still paints as fast as before.
  - `web/components/RevealOnScroll.tsx` watches the elements (IntersectionObserver) and
    plays each glide as a Web Animation, which changes no markup, so it cannot disagree
    with React while the page hydrates. The hidden start is "Scroll reveals" in
    `web/app/globals.css`; the row order is `stagger` in `web/lib/reveal.ts`. Only
    opacity, translate and scale move.
  - A tiny inline script in `<head>` (`REVEAL_BOOT` in `web/lib/reveal.ts`) marks the
    page before its first paint, so the elements start hidden without a flash. It does
    not mark it with reduced motion, and without JavaScript it never runs, so then
    everything is simply in place. If the page's scripts have not started within 6
    seconds, it removes the mark so nothing stays hidden. All four cases were tested,
    and every element was checked to end fully in place at 390 and 1440px on both
    pages, after client navigation, and after going back.

**Necessary or added**
- **Pages Next.js keeps hidden.** With Cache Components, Next.js keeps up to three
  recently visited pages in the document, hidden, so back and forward are instant. Two
  pages with the same ids then share the document, so:
  - The booking form's fields, error messages and the mobile menu take their ids from
    React's `useId`. Before this, a label on one page could point at another page's
    field.
  - The icon symbols and gold gradients are drawn once, in the root layout, so the gold
    curves and the key never depend on a copy inside a hidden page.
  - The phone action bar only looks at the page on screen.
- **PrimeCity card behaviour.**
  - Each photo shows for 4 seconds, and the change is a 0.7-second slide. A sideways
    swipe on a touch screen moves the photos by hand, either way; a swipe does not open
    the page, a tap does. Up-and-down drags still scroll the page.
  - The photos stop moving while a mouse is over the card, while the card has keyboard
    focus, and while it is off screen. After a swipe they stop moving until the page is
    loaded again, since the visitor is now moving them. With reduced motion they do not
    move on their own. This is how WCAG 2.2.2 is met without a pause button on the card.
  - A photo still loading keeps the one before it on screen.
  - The page's details are read inside a loading boundary, and the card link prefetches
    the page, so the page opens at once from the card. Each estate page is built ahead
    for every entry in `estate-pages.ts`.
  - An address under `/estates/` that is not an estate page shows the site's standard
    "404: This page could not be found." page with `noindex`. Its status code may be
    200 rather than 404: with Cache Components the page can start sending before it can
    tell the estate is missing. Search engines follow the `noindex`.
- **Hero slideshow behaviour.**
  - It keeps the design's fade-in and scroll drift. Each photo shows for 4 seconds (the
    first one from the end of the fade-in), the clip plays once to its end, and each
    change is a 0.9-second crossfade.
  - There is no pause or play icon. Tapping or clicking the picture pauses it, and doing
    so again starts it. For keyboard and screen reader users the picture is a button
    ("Pause the slideshow" / "Play the slideshow") with a white and navy focus ring.
    WCAG 2.2.2 requires a way to pause motion that lasts longer than 5 seconds.
  - It pauses while the hero is off screen.
  - A photo's 4 seconds start once it has loaded. If the next photo is still loading,
    the current one stays until it is ready, so the coin never fades to empty.
  - The clip downloads after the page has loaded. When its turn comes it starts playing
    behind the photo, and the photo fades to it once it is moving. iPhones load video
    only when asked to play, so without this they would never show it. If the clip has
    not started within 5 seconds, or fails to load, that round goes on without it.
  - The photos are loaded at the width they are drawn, not the width of the coin. A photo
    fills the coin's height, so it is about 1.6 times as wide as the coin. Loading it at
    the coin's width left the name on the vests blurred.
  - With reduced motion or Data Saver turned on, it starts paused on the first photo, and
    with Data Saver the clip is not downloaded. Without JavaScript the first photo stays.
  - The design's fade-in now starts from 1% opacity instead of 0. Browsers skip pictures
    painted fully transparent when they measure how fast the page loads (LCP), so from 0
    the first photo was not counted until a later repaint.
  - On phones the hero text sits over the bottom of the picture, so the text block lets
    taps through to the picture except on its own links and text.
- **Error colour.** The design has no error state, so errors use `#b42318` (AA contrast
  on white and on the pale form background).
- **Focus outline.** It is navy instead of gold in the gold booking section, where a
  gold outline would not show.
- **Header from 901 to 1100px.** At these widths the design's header is too wide for one
  line, so the links are spaced more tightly.
- **Skip link.** A "Skip to content" link appears when you press Tab.
- **Without JavaScript.** The FAQ answers show open, and the form posts and shows a
  plain confirmation page. On phones the Menu button is hidden, because it cannot open;
  every section is still on the page.
- **Form checks.** In the browser they load the first time someone uses the form, so
  Zod is not part of the first page load. They use Zod Mini. The server runs full Zod
  and has the final word.
- **Rate limit storage.** It is kept in the database, so it holds across serverless
  instances.
- **Booking emails.** They are sent with Next.js `after()`, which is best effort.
  `notified_at` shows which bookings were emailed (query above).
- **Missing estate details.** `location`, the sizes and `image` may be empty, because
  the two sold-out estates have none.
- **Contact numbers.** They are shown as written, but the phone and WhatsApp links use
  the international form (`tel:+234…`, `wa.me/234…`).
- **Fonts.** Familjen Grotesk and Hanken Grotesk are preloaded with latin and latin-ext,
  as asked. The page has no latin-ext characters today, so removing `latin-ext` from
  `subsets` in `web/app/layout.tsx` would save about 35 KB on the first visit. Those
  characters would still load if they ever appear.
- **npm audit.** `npm audit` reports 4 moderate warnings, all from `drizzle-kit`, a
  development-only migration tool. `npm audit --omit=dev` finds none in the packages the
  website uses.

## Lighthouse

These scores were measured before the hero photo became a slideshow (see below). Measured on
the production build served by `next start` on localhost, with Lighthouse 13.7. The mobile preset uses simulated slow 4G and a 4× CPU slowdown. The test machine
was a 2015 dual-core laptop, so expect better numbers on a typical host with a CDN.

| Run | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Mobile 1 | 94 | 100 | 100 | 100 | 1.2 s | 280 ms | 0 |
| Mobile 2 | 95 | 100 | 100 | 100 | 1.1 s | 250 ms | 0 |
| Mobile 3 | 88 | 100 | 100 | 100 | 1.2 s | 450 ms | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 60 ms | 0 |

Mobile median: 94.

**With the hero slideshow.** Measured again on 23 December 2026, three mobile runs, after
the peace-sign photo and the sharper photo sizes were added. Other programs were keeping
the machine busy, so the performance scores are not reliable.

- Accessibility, best practices and SEO: 100 in every run.
- LCP 2.2–2.3 s: the first photo. It was 1.8 s before the photos were loaded at their
  drawn width; the first photo is now 82 KB instead of about 50 KB on Lighthouse's test
  phone. In Chrome without throttling it is 0.4–0.7 s on phone and desktop widths.
- CLS 0.
- Performance 72–77. Almost all of the loss is Total Blocking Time (0.9–1.5 s). The
  script behind it is the same file as in the runs in the table above, and its run time
  grows as the machine slows: Lighthouse's CPU benchmark was 560–1,120 in these runs
  against about 1,500 for the table.

**The PrimeCity page and the homepage, 23 December 2026**, after the PrimeCity page was
redesigned. Mobile preset, production build. The machine was again busy with other
programs (load average 22 to 45), so the performance scores vary from run to run.

| Run | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS | CPU benchmark |
|---|---|---|---|---|---|---|---|---|
| PrimeCity 1 | 74 | 100 | 100 | 100 | 1.7 s | 1,500 ms | 0 | 1,161 |
| PrimeCity 2 | 92 | 100 | 100 | 100 | 1.8 s | 340 ms | 0 | 1,549 |
| PrimeCity 3 | 79 | 100 | 100 | 100 | 1.8 s | 900 ms | 0 | 741 |
| Homepage 1 | 81 | 100 | 100 | 100 | 2.1 s | 730 ms | 0 | 403 |
| Homepage 2 | 73 | 100 | 100 | 100 | 2.2 s | 1,360 ms | 0 | 1,398 |

With the launch poster at the top of the PrimeCity page (24 December 2026, load average
19 to 47):

| Run | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS | CPU benchmark |
|---|---|---|---|---|---|---|---|---|
| PrimeCity 1 | 78 | 100 | 100 | 100 | 1.6 s | 1,020 ms | 0 | 734 |
| PrimeCity 2 | 92 | 100 | 100 | 100 | 1.6 s | 350 ms | 0 | 1,676 |
| PrimeCity 3 | 76 | 100 | 100 | 100 | 1.7 s | 1,220 ms | 0 | 1,743 |

The page's LCP is the poster. In Chrome without throttling it is 0.4 to 0.6 s at 390px
and 0.3 to 0.4 s at 1440px once the image optimiser has made its copies. The very first
request after a build waits while they are made (2.5 s once here).

After the About section's five photos were added (24 December 2026, load average 21 to
29), the homepage scored 68, 90 and 71 for performance and 100 for the rest. LCP was
2.3 to 2.4 s, and 3.1 s in the first run after the build, while the image optimiser made
its copies; Total Blocking Time was 330 to 1,540 ms. The five photos load only as the
visitor scrolls near them, so they are not part of the first load.

After "In the press" gained its five cards and logos (24 December 2026, load average 54
to 67, so the machine was very busy), two runs scored 59 and 79 for performance and 100
for accessibility, best practices and SEO. LCP was 3.8 s and 2.3 s; Total Blocking Time
1,970 ms and 800 ms; CLS 0. The five logos are not fetched at load, at 390px or at
1440px. They load as the visitor scrolls near the section. Those runs were before the
logos moved into the moving banner; see the next paragraph.

With the moving banner (24 December 2026, load average 15 to 41), two runs scored 72 and
78 for performance and 100 for accessibility, best practices and SEO. LCP was 2.3 s and
2.2 s; Total Blocking Time 1,600 ms and 890 ms; CLS 0. Lighthouse flagged nothing about
the banner's animation or the logo images. The banner's logos now load with the page, at
low priority (11 KB at 390px, 8 KB at 1440px), because lazy loading never starts for a logo
clipped at the banner's edge; with them, the hero photo still paints at 0.6 s at 390px
and 0.3 s at 1440px in Chrome without throttling.

With the slide-ins (24 December 2026, load average 66 to 83, the busiest yet), two runs
scored 71 and 67 for performance and 100 for accessibility, best practices and SEO. LCP
was 2.3 s and 2.6 s; Total Blocking Time 1,580 ms and 1,810 ms; CLS 0. Warm, in Chrome
without throttling, the hero photo painted at 0.44 to 0.57 s at 390px and 0.32 to 0.54 s
at 1440px. Lighthouse lists six animations that the browser cannot run off the main
thread. All six are the design's "Four steps" effects (the key's teeth growing and the
step cards changing colour) and were listed before the slide-ins were added; none is a
slide-in.

When the slide-ins became slower timed glides (25 December 2026), Lighthouse was not run,
because the computer had about 230 MB of disk left. In Chrome without throttling the hero
photo painted at 0.5 to 1.2 s at 390px and 0.34 to 0.51 s at 1440px, as before.

Measure the deployed site with PageSpeed Insights before launch.
