# Build the Kairos Realty homepage (Next.js + FastAPI)

You are a senior full-stack engineer with a strong eye for design. Build a production-ready homepage for **Kairos Realty Development Limited**, a land and estate company in Ilorin, Nigeria. The design is finished and approved. Your job is to reproduce it faithfully, not to redesign it.

## 1. Read these files first

| File | What it is |
|---|---|
| `design/desktop-1440.png` | The approved desktop design, full page |
| `design/phone-390.png` | The approved phone design, full page |
| `design/homepage-source.html` | The design's source. **This is the source of truth** for copy, SVG paths, icons, spacing, colours and animation logic |
| `design/handoff-source.html` | Design notes on colour, type, motion and layout |
| `images/` | `hero.jpg`, `story.jpg`, `primecity.jpg`, `abike.jpg`, `logo.png` (light backgrounds), `logo-white.png` (navy backgrounds) |

`homepage-source.html` uses a small template syntax. Translate it to React; do not ship it or its `support.js`:
- `{{ name }}` is a value returned by `renderVals()` in the script at the bottom
- `<sc-for list="{{ items }}" as="x">` is a `.map()`
- `<sc-if value="{{ cond }}">` is a conditional
- `class Component extends DCLogic` is React-like: `state`, `setState`, `componentDidMount`
- `hint-*` attributes, `data-props`, `startAt`, `showMenu`, `showSent` and `[data-phone]` belong to the design tool. Ignore them.

The screenshots show finished states. The phone action bar does not appear in the phone screenshot, but it must be built (section 6).

**Before writing code**, reply with a short plan: the folder structure, the component list, and anything in the files that conflicts with this prompt. Then start building without waiting, unless something blocks you.

## 2. Stack

**Frontend, `/web`**
- Next.js, current stable version, App Router, TypeScript in strict mode
- Tailwind CSS, with the design tokens defined once as theme variables
- `next/font/google`: Familjen Grotesk (600, 700) for headings and Hanken Grotesk (400, 600, 700) for everything else. Include the `latin-ext` subset so "Àbíké" renders correctly
- `next/image` for photos and logos; the hero image loads with priority
- React Hook Form and Zod for the booking form
- No UI kit, no icon library and no animation library. CSS plus small hooks are enough

**Backend, `/api`**
- FastAPI, Python 3.12 or later, Pydantic v2 and `pydantic-settings`
- SQLAlchemy 2 (async), PostgreSQL and Alembic migrations
- `phonenumbers` for phone validation
- pytest and httpx for tests

Add a root `docker-compose.yml` for local PostgreSQL, `.env.example` files for both apps, and a README with exact run commands. If you are unsure about a current framework API, check the official docs instead of guessing.

## 3. Design rules that must not be broken

1. **Nothing has square corners.** Buttons, the menu bar and icon badges are fully round. Fields are 18px, small cards 26 to 30px, photo cards 36px, large panels 40 to 44px.
2. **Every arrow points straight right.** Never use a diagonal arrow.
3. **Colours are exact:**
   - Navy `#022276`
   - Light gold `#E5BB63`. Never use it for text on white
   - Mid gold `#BB8A2F`
   - Deep gold `#936013`. The only gold allowed for small text on white
   - Body text `#2B3350`
   - Pale panel `#F3F5FB`
   - Pale gold badge `#FBF1DC`
   - Logo gradient, top to bottom: `#E5BB63`, `#BB8A2F` at 55%, `#936013`
4. **Copy the SVG paths exactly**: the hero key, the buying key, the section curves and the icons. Do not redraw or approximate them.
5. **Do not invent content.** No made-up testimonials, statistics, prices, awards or amenities, and no stock or AI-generated images.
6. **Do not add sections, gradients, shadows or effects** that are not in the design.

## 4. Page structure, in order

1. **Floating menu bar**: white pill, sticky, 14px from the top (10px on phones), colour logo, 5 links, "Book an inspection" button. It sits over the hero.
2. **Hero**: navy, with a large circular photo and a navy key shape sliding in from the left. The `h1` sits inside the key: "The right moment / to own the earth".
3. **Estates**: 2 large photo cards for the estates on sale, then 2 pills for the sold-out estates.
4. **Plot sizes**: gold panel with an inner navy panel. 150, 300 and 450 sqm buttons redraw the plot to scale beside a car.
5. **About**: round photo with a gold progress ring, the story, and 3 stat cards.
6. **How to buy**: navy, a large gold and white key, and 4 step cards.
7. **Questions and press**: an accordion and 2 press cards.
8. **Book an inspection**: gold, contact details and a white form card.
9. **Footer**: navy.

Section curves separate the hero and estates, about and how to buy, how to buy and questions, questions and booking, and booking and footer. Build one reusable `SectionCurve` component with props for the fill colour, the colour above, the ribbon colour and mirroring.

Take all wording from `homepage-source.html`.

## 5. Motion

The main easing is `cubic-bezier(.2,.8,.2,1)`. Exact logic is in the source script.

- **Hero, on load:** the key slides in from -55% over 1.2s. The gold coin develops into the photo over 1.8s, starting at 0.5s.
- **Hero photo, on scroll:** drifts up by 5.5% across the first 800px.
- **Section curves, on scroll:** the ribbon rises 16 units and the hairline 34 as each curve enters.
- **Estate card, on hover or keyboard focus:** a gold circle grows from the arrow badge to fill the info panel over 0.7s, and the photo scales to 1.05 over 0.9s.
- **Plot size, on tap:** width and height animate over 0.6s.
- **Story ring, on scroll:** draws around the photo.
- **Stats:** count up once over 1.1s when first seen. Render the real numbers in the server HTML.
- **Buying steps:** choosing a step extends the key's teeth up to it over 0.5s, and the chosen tooth is gold.
- **Arrow badges on buttons and press cards, on hover:** the arrow slides 4px to the right.

Rules: animate only `transform`, `opacity`, `clip-path` and SVG attributes, except for the plot rectangle and key teeth. Use one shared scroll listener with `requestAnimationFrame`, and passive listeners. With `prefers-reduced-motion`, show every finished state immediately. The page must be complete and readable with JavaScript disabled.

## 6. Responsive behaviour

- **1100px and below:** step cards become 2 by 2.
- **900px and below:** links collapse into a menu button that opens inside the white bar. The booking section stacks.
- **640px and below:** single column, 56px section padding, and these phone behaviours:
  - The buying key sticks below the menu bar, and each step cuts its tooth as the visitor scrolls.
  - The booking form comes before the contact details.
- **Phone action bar (900px and below):** a floating white pill at the bottom with "Book an inspection" and "WhatsApp". It appears when the estates come into view and hides at the booking form. Respect the safe-area inset.

There must be no sideways scrolling at 320px.

## 7. Backend

**Estate:** `id`, `slug`, `name`, `location`, `min_sqm`, `max_sqm` (both nullable), `status` (`selling` or `sold_out`), `price_from_ngn` (nullable), `image`, `image_alt`, `sort_order`

Seed data:

| Name | Location | Size | Status |
|---|---|---|---|
| PrimeCity Ilorin | Oke-Ose, Ilorin | 150 to 450 sqm | selling |
| Àbíké Garden | Laduba-Afon | 300 to 450 sqm | selling |
| The Kairos Estate | not supplied | not supplied | sold_out |
| Kairos Estate II | not supplied | not supplied | sold_out |

**InspectionRequest:** `id` (UUID), `full_name`, `phone_e164`, `estate_id` (nullable, meaning "Show me both"), `preferred_date`, `status` (`new`, `confirmed`, `done`, `cancelled`), `created_at`

**Endpoints**
- `GET /api/v1/estates`, with an optional `status` filter
- `GET /api/v1/estates/{slug}`
- `POST /api/v1/inspections`: returns 201 with the request id. It returns nothing else about the person
- `GET /health`

**Booking rules**
- Name: 2 to 100 characters, trimmed
- Phone: parse with default region `NG`, accept valid international numbers, store as E.164
- Date: today or later in the `Africa/Lagos` time zone
- Reject an estate that is sold out
- Treat a repeat of the same phone, estate and date within 10 minutes as the same request
- Add a hidden honeypot field and a rate limit per IP address
- Save first, then email the company in the background. A failed email must be logged and must never lose the booking
- Do not write names or phone numbers to the logs

Use one consistent error format with field-level messages. Allow only the web app's origin in CORS. Keep every secret in environment variables.

## 8. Connecting the two

- Fetch estates in a Server Component and revalidate hourly. If the API is down, fall back to a typed local copy of the seed data so the page never breaks.
- Submit the form through a Next.js Route Handler that forwards to FastAPI, so the API address stays private. Forward the visitor's IP address safely so rate limiting still works, and trust that header only from the web app.
- The form needs loading, field error, server error and success states. **Show "Inspection requested" only after the API confirms the booking was saved.** Keep what the visitor typed if it fails.
- Move keyboard focus to the first error, or to the success message.

## 9. Missing information

Kairos has not supplied these yet. Read them from environment variables or the database, and never invent them or show square brackets on the live page:

- **Price:** show "Price on request" when it is empty
- **Phone and WhatsApp:** hide the phone row and the WhatsApp button when empty. When set, open `https://wa.me/<number>`
- **Office address:** show "Ilorin, Kwara State" when empty
- **Email:** `Kairosrealtydevelopment@gmail.com`, set through an environment variable
- **Press article links:** do not link to a newspaper's homepage. Show the card without a link or arrow until the article address is set
- **Partnership, Careers and Blog:** hide these footer links until the pages exist

List every missing item in the README under "Before launch". Add that Kairos must approve this sentence: "title checks completed before allocation".

## 10. Quality bar

- Semantic HTML, one `h1`, correct heading order, labels on every field, visible 3px focus outline, 44px minimum touch targets, WCAG AA contrast
- Accordion, menu and step buttons work fully by keyboard, with correct `aria-expanded` and `aria-pressed`
- Metadata, Open Graph image, sitemap, robots, and `RealEstateAgent` structured data using confirmed facts only
- Lighthouse on mobile, production build: aim for 90+ performance and 95+ accessibility, best practices and SEO. Report the real scores
- Next.js: type-check, lint and build all pass. FastAPI: tests cover valid bookings, bad phone numbers, past dates, sold-out estates, duplicates, the honeypot and email failure
- One Playwright test that completes a booking

## 11. How to work

1. Scaffold both apps, the tokens, fonts and images.
2. Build the static page section by section.
3. Take screenshots at 1440px and 390px and compare them with the design files. Fix differences in spacing, type, colour and curves before moving on.
4. Add motion, then the responsive behaviour. Check 320, 390, 768, 1024 and 1440px.
5. Build the API, database and tests, then connect the form.
6. Run every check in section 10 and finish the README.

After each step, tell me what is done, what you checked and what is still open. Do not claim that something works unless you ran it. If you cannot run a check, say so.

Start with the plan.
