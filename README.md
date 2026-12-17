# Travify

Travify is a travel website where visitors discover hand-picked destinations, top stays and travel stories,
and send booking requests that the Travify team manages from a secure admin panel.

The original Create React App single page was migrated to **Next.js 16 (App Router)** with a PostgreSQL
backend, and then redesigned: a calmer, more premium visual system, new professional photography, dedicated
pages for stays, assisted password recovery and an admin panel that works on phones. The original structure,
sections and colour story are kept, and every button, form and link does something.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Design system](#design-system)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Admin panel](#admin-panel)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Security](#security)
- [Migration notes](#migration-notes)
- [Photo credits](#photo-credits)
- [Known limitations](#known-limitations)

---

## Features

**Public website**

| Area | What it does |
| --- | --- |
| Header | Transparent over photo heroes, solid on scroll and on light pages; live search with destination, stay and story suggestions (a full-screen search sheet on phones), notification bell with unread count, account menu. Below 1024 px the bar keeps only the logo, search, cart and menu; the slide-in menu (open and close animations, focus kept inside, page locked behind it) holds the navigation, guides and the account links |
| Hero | “Explore The World With Travify” over full-bleed photography, with a link to every destination |
| Trip finder | A boarding-pass style finder (*Where · When · Landscape*) that leads to filtered destination results; the chosen date pre-fills bookings |
| Recommended destinations | Swipeable scroll-snap carousel of featured destinations with previous / next buttons, page dots, *Book now* and a link to each detail page |
| Browse by landscape | Photo tiles for each landscape type with live trip counts (a swipeable row with page dots on phones) |
| Elevate your adventures | Feature highlights (copy in `src/lib/site.js`) |
| Top stay picks | Interactive card deck (previous / next buttons, dots, swipe and arrow keys) linking to each stay page and *Book this stay* |
| Stories | Latest stories; full stories page with a featured story, categories, search and pagination |
| Testimonials | Quote carousel with ratings, dots, arrow keys and swipe. It rotates once through the quotes and stops, pauses on hover and focus, and stays still for reduced motion |
| Reach out anytime | Newsletter sign-up stored in the database, with success and error states |
| Footer | Contact details and social links editable from the admin panel, navigation to every section (shop, culture notes, tutorials, checklists, glossary, FAQ), privacy notice, photo credits and the *Designed & Developed by Ravand* credit (opens ravand.dev in a new tab) |
| Destinations | 30 trips in 20 countries (see the [content update](#december-2026-content-update)). Search, landscape filter chips, a country filter (`?country=`), sorting, pagination and an empty state with a clear reset; detail pages with highlights, *What's included*, a booking card, a sticky booking bar on phones and related trips |
| Stays | `/stays` listing and a page per stay (`/stays/<slug>`) with amenities, guest capacity, nightly price and the same booking card and phone booking bar |
| Booking | Validated booking requests (destinations and stays) with nights × price estimates for stays, reference numbers such as `TRV-7KQ2M9`, a boarding-pass confirmation and rate limiting |
| Accounts | Sign up, sign in, *My account* with bookings, cancellation of pending requests, notifications, profile and password change |
| Password recovery | *Forgot password?* creates a request for the team; an administrator issues a one-time link valid for 24 hours, which the traveller uses to choose a new password (see [Known limitations](#known-limitations)) |
| Shop | `/shop` with category chips (bags, on the water, on the road) and a page per product (`/shop/<slug>`) with details, quantity and related gear. Products are managed in the admin panel |
| Cart and orders | Cookie-based cart with quantity changes and removal, a header cart badge, and an order request form (nothing is charged online). Each order gets a reference such as `ORD-4FJ8KP` and its own page, which only the customer's account, the browser that placed it or the team can open. Signed-in customers see their orders in *My account*, can cancel pending ones and are notified of every status change |
| Contact | `/contact` with a message form (topic, optional booking or order reference, spam trap, rate limit), the contact details from *Site settings* and shortcuts to the FAQ. Messages land in the admin inbox. Links such as *Ask a question* and *Ask about this order* open it with the topic and reference filled in |
| Travel content | `/culture` (greetings, table manners and customs for every country Travify visits, linked to its trips and stays), `/glossary` (searchable travel terms), `/tutorials` (step-by-step guides), `/free-content` (printable checklists whose ticks are saved in the browser, and a trip budget spreadsheet). The text lives in `src/content/` |
| How it works | The existing `/about#how-it-works` and `/about#faq` sections, now also covering shop orders and the contact page |
| Privacy | `/privacy` explains what is stored, the three cookies, IP-based abuse limits and how to have data removed. Expired sign-in sessions and rate-limit records are deleted automatically |
| System pages | Redesigned 404 and error pages with a way back home, error boundaries, SEO metadata, Open Graph image, sitemap (destinations, stays, stories, products, tutorials and checklists), robots, web manifest, `/credits` |

**Admin panel** (`/admin`) — see [Admin panel](#admin-panel).

---

## Tech stack

- **Next.js 16** (App Router, Server Components, Server Actions, Turbopack) and **React 19**, written in JavaScript
- **PostgreSQL** with **Prisma 7** (`@prisma/adapter-pg` driver adapter)
- **Zod** for validation, **react-icons**, Bootstrap *reboot* only (the rest of Bootstrap, MUI, Emotion, styled-components, GSAP and Tailwind were unused and have been removed)
- Carousels are native CSS scroll-snap and a few lines of React; the Swiper library was removed in the redesign to cut
  the home page's JavaScript
- CSS Modules per component with shared design tokens in `src/app/globals.css`; Poppins (interface) and Newsreader
  (long-form reading) are self-hosted with `next/font/local`
- Tests: Node's built-in test runner (unit) and Playwright (end-to-end)

---

## Design system

All visual decisions live as CSS custom properties in `src/app/globals.css`, so pages and the admin panel share one identity.

- **Colour:** Deep Sea `#10213d` (text, dark surfaces), Lagoon `#216ce7` (actions, links, focus), Sky `#65c8ff` (highlights
  on dark backgrounds) and Mist `#f2f6fa` (quiet surfaces), with semantic success, warning and danger tones. Text and
  interactive colours meet WCAG AA contrast.
- **Type:** Poppins for headings and interface text on a fluid scale (`clamp()`), Newsreader for story and destination
  body copy, where long reading benefits from a serif.
- **Shape and depth:** pill-shaped buttons (`tv-btn-primary`, `-secondary`, `-ghost`, `-light`), a small radius scale
  (8–28 px) and three shadow levels, used by importance rather than on everything.
- **Motif:** the boarding pass. The trip finder, booking confirmation, catalogue codes and the 404 page use a ticket with
  a perforated stub, a nod to the logo's aeroplane.
- **States:** every control has hover, `:focus-visible`, active and disabled styles; forms show inline errors with
  `aria-invalid`/`aria-describedby`, pending buttons and success messages; lists have designed empty states.
- **Mobile first:** layouts are built from 320 px up; buttons are 48 px tall (40 px in compact toolbars) and icon
  buttons 44 px; dialogs become bottom sheets on phones; and no page scrolls sideways (checked automatically at 320,
  390, 768, 1024 and 1440 px).
- **Motion:** short transitions that answer an action (menus, dialogs, the stay deck). The testimonial rotation can be
  paused, stops while it has keyboard focus, and is off for people who prefer reduced motion.
- **Photography:** one ratio per component (4:3 destination and stay cards, 16:11 story cards, full-bleed heroes),
  served through `next/image` with responsive sizes; only above-the-fold images are preloaded.

---

## Getting started

### Requirements

- Node.js **20.9 or newer** (22 LTS recommended)
- PostgreSQL **14 or newer** (local install, Docker, or a hosted database such as Neon, Supabase or RDS)

### Setup

```bash
# 1. Install dependencies (also generates the Prisma client)
npm install

# 2. Configure environment variables
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
#    then edit .env: DATABASE_URL, NEXT_PUBLIC_SITE_URL, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. Create the database schema
npm run db:migrate          # development; use `npm run db:deploy` on servers

# 4. Load the initial content and create the first administrator
npm run db:seed

# 5. Start the development server
npm run dev                 # http://localhost:3000
```

Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` to open the admin panel.
The seed is idempotent: content tables are only filled when they are empty and an existing admin is never overwritten.
To create or promote another administrator later run `npm run admin:create -- --email you@example.com --name "Your Name"`.

### Quick local PostgreSQL with Docker

```bash
docker run --name travify-db -e POSTGRES_USER=travify -e POSTGRES_PASSWORD=change-me \
  -e POSTGRES_DB=travify -p 5432:5432 -d postgres:16
# DATABASE_URL="postgresql://travify:change-me@localhost:5432/travify?schema=public"
```

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | **yes** | PostgreSQL connection string. Never exposed to the browser. |
| `NEXT_PUBLIC_SITE_URL` | **yes in production** | Public base URL (e.g. `https://travify.example`), used for canonical URLs, sitemap and Open Graph. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | for seeding | First administrator created by `npm run db:seed` / `npm run admin:create`. Password ≥ 10 characters. Change it after the first login. |
| `TRUST_PROXY` | recommended | `true` when the app runs behind a trusted proxy/CDN that sets `X-Forwarded-For` (Vercel, Nginx, Cloudflare). Used for per-IP rate limiting. |
| `RATE_LIMIT_IP_MULTIPLIER` | optional | Scales per-IP limits (default `1`), e.g. for users behind a shared corporate IP. Per-email login limits are unaffected. |
| `TEST_DATABASE_URL` | e2e tests only | Separate database for the Playwright suite. Must differ from `DATABASE_URL`. |

No secrets are hard-coded. `.env` is git-ignored; `.env.example` documents every variable.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (does **not** need database access) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals rules) |
| `npm test` | Unit tests (`node --test`) |
| `npm run test:e2e` | Playwright end-to-end tests (see below) |
| `npm run db:migrate` / `db:deploy` | Apply migrations (dev / production) |
| `npm run db:seed` | Seed initial content and the admin account |
| `npm run admin:create` | Create or promote an administrator |

---

## Testing

### Unit tests

```bash
npm test
```

Covers password hashing, validation schemas (including password recovery, stay amenities, cart, order, contact
message and product forms), order and booking references, safe redirects, CSV escaping, formatting, admin list helpers
and the consistency of the content modules in `src/content/`.

### End-to-end tests

The Playwright suite (78 tests) runs against a production build on port 3100 and a **separate database**:

```bash
createdb travify_test                       # or create it in your PostgreSQL tool
# add to .env: TEST_DATABASE_URL="postgresql://…/travify_test?schema=public"
npm run build
npm run test:e2e
```

The global setup only applies migrations (`prisma migrate deploy`) and the idempotent seed — it never deletes data,
but the tests do create users, bookings and content, so never point `TEST_DATABASE_URL` at real data.
For a perfectly clean run, use a fresh empty database. Playwright uses its own browser download
(`npx playwright install chromium` the first time).

What is covered: every public and auth page (status, title, console errors, broken images, horizontal overflow at
320/390/768/1024/1440 px), header states, search and suggestions on desktop and in the phone search sheet, the trip finder,
landscape tiles, filters, sorting, pagination, stories search, the stay deck, stay pages, menu drawer, notifications,
newsletter, guest and stay bookings with validation and the phone booking bar, sign-up/sign-in/sign-out, password
show/hide, password change, the full password recovery journey (request, admin-issued link, reset, link reuse and made-up
links), booking cancellation, login rate limiting, open-redirect protection, admin access control (anonymous, traveller,
editor, admin), user deactivation revoking sessions, destination CRUD with image upload, stay creation with amenities,
stories, testimonials, stays visibility, booking status workflow with traveller notification, CSV exports, subscribers,
site settings and the activity log. Shop and content pages: category filters, adding to the cart, quantity changes and
removal, checkout validation, guest and signed-in order requests, private order pages, order cancellation, the admin
order workflow with customer notification and CSV export, product creation, stock and deletion, the contact form with its
spam trap and the admin inbox, culture notes, glossary search, tutorials, checklist ticks and the budget download.

---

## Admin panel

Open `/admin` (the account menu and menu drawer link to it for staff). The panel uses the same design system as the
website; on phones the sidebar becomes a drawer and tables turn into stacked cards, so every module works on a phone. Roles:

| Role | Access |
| --- | --- |
| **Traveller** (`USER`) | Website account only (`/account`). |
| **Editor** (`EDITOR`) | Dashboard, bookings and shop orders (view/update), messages, destinations, stays, stories, testimonials, shop products, subscribers, activity log. |
| **Administrator** (`ADMIN`) | Everything above plus users, site settings and deleting bookings, orders and messages. |

Modules:

- **Dashboard** — pending bookings, bookings in the last 30 days with trend, confirmed booking value, subscribers,
  30-day bookings chart, status breakdown, most requested trips, latest requests, recent activity and database status.
- **Bookings** — search (reference, guest, email, trip), status filter, sortable columns, pagination, CSV export, detail page
  with guest/trip data, status workflow (Pending → Confirmed / Cancelled / Completed), internal notes and history.
  Signed-in travellers receive an in-app notification on every status change.
- **Destinations / Stays / Stories / Testimonials** — create, edit, delete (with confirmation), publish/hide,
  featured flag, ordering, image upload (JPEG, PNG, WebP, AVIF, GIF ≤ 5 MB, verified by file signature).
  Destinations have highlights and *What's included* lists; stays have a page address (slug), description,
  amenities and maximum guests. Changes appear on the website immediately (cache tags are invalidated on save).
- **Orders** — shop order requests with search (reference, customer, email, item), status filter, CSV export and a
  detail page with items, delivery details, status workflow (Pending → Confirmed → Shipped, or Cancelled), internal notes
  and history. Pending orders are counted in the sidebar; signed-in customers are notified of every status change.
- **Messages** — the contact-page inbox. Open messages come first and are counted in the sidebar; each message links to
  the booking or order it mentions and has *Reply by email* and *Mark as handled*.
- **Shop products** — create, edit, delete, price, category, details list, icon or photo, stock and visibility.
- **Subscribers** — search, CSV export, removal.
- **Users** (admin) — create team members, change roles, set passwords, issue one-time password reset links
  (open requests from *Forgot password?* are counted in the sidebar and can be filtered), deactivate (signs the user out
  everywhere), delete. You cannot demote or delete yourself, and the last active administrator is protected.
- **Site settings** (admin) — contact email, phone, address and social profile URLs shown in the footer.
- **Activity log** — audit trail of admin changes and important website events.

---

## Deployment

Any Node.js host works (Vercel, Render, Railway, Fly.io, a VPS with `npm start`).

1. Provision PostgreSQL and set `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` and `TRUST_PROXY=true` (when behind a proxy).
2. Build: `npm ci && npm run build` (the build does not connect to the database).
3. Before starting a new release run `npm run db:deploy` (applies pending migrations).
4. First deployment only: `npm run db:seed` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` set (or `npm run admin:create`).
5. Start: `npm start` (or let your platform run `next start`). Health check endpoint: `GET /api/health`.

**Vercel:** import the repository, add the environment variables, and use `npm run db:deploy && next build` as the build
command if you want migrations to run on each deploy. Uploaded images are stored in PostgreSQL, so no extra storage
service is required.

**Multiple instances:** sessions and rate limits live in PostgreSQL and work across instances. Public pages use the Next.js
data cache; on self-hosted multi-instance setups configure a shared [cache handler](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers)
so content edits invalidate every instance immediately (otherwise other instances refresh within an hour).

---

## Project structure

```
prisma/                 schema, migrations, seed (seed-data.mjs holds the initial content)
public/images/          destination, stay, story and people photography
public/downloads/       trip budget spreadsheet (CSV)
scripts/                create-admin.mjs
src/
  app/
    (site)/             public pages: home, destinations, stays, blog, about, account, shop, cart, orders,
                        contact, culture, glossary, tutorials, free-content, privacy, credits
    (auth)/             login, signup, forgot-password, reset-password
    admin/              admin panel pages and _actions (Server Actions)
    actions/            public Server Actions (auth, booking, newsletter, account, shop, contact)
    api/                me, search, media, health, admin CSV exports
  assets/               logo, hero and section images, Poppins and Newsreader font files
  components/           site, home, destinations, stays, blog, booking, account, auth, admin, shop, content, system, ui
  content/              culture notes, glossary, tutorials and checklists (edit these files to change the text)
  lib/                  db, session/auth, validation, rate limiting, cart, data queries, helpers
  proxy.js              /Login redirect + optimistic auth redirects
tests/unit, tests/e2e   automated tests
```

`font/` and `Media/` contain assets from the original project that the site does not use (kept for reference).

---

## Security

- Passwords hashed with **scrypt** (per-user salt, constant-time comparison, timing-safe login for unknown emails).
- Server-side **sessions** in PostgreSQL; the browser only holds a random token in an `httpOnly`, `SameSite=Lax`
  (and `Secure` in production) cookie, stored hashed (SHA-256). Sessions are revoked on password change, role change,
  deactivation and logout.
- **Authorization on the server** for every admin page, Server Action and API route; the proxy only adds a fast redirect.
- **Rate limiting** (PostgreSQL, multi-instance safe) for sign-in (per IP and per email), sign-up, bookings, shop orders,
  contact messages and newsletter. Expired limits and sessions, which hold IP addresses, are pruned automatically.
- The cart cookie only holds product IDs and quantities; prices are always read from the database, and checkout is
  refused if the total changed after the customer saw it. Order pages are private (customer account, the placing
  browser's `httpOnly` cookie, or staff); anyone else gets a 404. The contact form has a hidden spam trap.
- **Validation** of every input with Zod; output is rendered as text (no raw HTML), JSON-LD is escaped.
- Server Actions include Next.js built-in CSRF protection (Origin check); admin CSV exports neutralise spreadsheet formulas.
- Uploads are checked by file signature (no SVG), served with `nosniff` and a restrictive CSP.
- Security headers: Content-Security-Policy, X-Frame-Options/frame-ancestors, Referrer-Policy, Permissions-Policy, HSTS (production).
- Open-redirect protection for `?next=` after login; guest bookings are never attached to accounts by email
  (email ownership is not verified).
- Password recovery never reveals whether an email has an account (same message, rate limited per IP and per email).
  Reset links are random 256-bit tokens stored hashed, valid once for 24 hours, replaced when a new link is issued,
  and using one signs the account out everywhere.

---

## Migration notes

- `react-scripts` / CRA replaced by Next.js; routes: `/` and `/Login` (now `/login`, the old URL permanently redirects), plus the new pages above.
- Global CSS files were converted to CSS Modules, removing style leaks between pages (e.g. the login heading picked up home-page styles).
- Unused dependencies removed: MUI, Emotion, styled-components, GSAP, Tailwind, react-bootstrap, react-icons-kit, testing-library, web-vitals.
- Design kept, with purposeful refinements: consistent spacing and radii, a single pill-shaped search field (the icon used to sit
  outside the input), real keyboard focus styles, 24 px touch targets for carousel dots, two-column trip finder on phones,
  layout fixes at tablet widths, the login page now uses Poppins as its CSS intended, and two colours were deepened slightly
  to meet WCAG AA contrast (`rgb(127,127,127)` → `#6c6c6c` for muted text, `rgb(0,145,255)` → `#0075d4` for category tags).
- Placeholder (lorem ipsum) copy was replaced with real copy; marketing text lives in `src/lib/site.js`, catalogue content in the database.
- Lighthouse after the migration (mobile emulation, production build, before the redesign): home 96–97 performance / 100 accessibility / 100 best practices / 100 SEO; destinations, blog and about 92–96 / 100 / 100 / 100; CLS 0 on all audited pages.
- Lighthouse after the redesign (same setup, two runs per page): accessibility 100 and best practices 100 on every audited page;
  SEO 100 except the sign-in page, which is deliberately `noindex`. Performance: home 81–86 (the hero now hydrates an
  interactive trip finder, stay deck and two carousels), destinations 90, destination and stay pages 92–96, stays 91–96,
  stories 91–96, about 88–94, sign-in 98–99. CLS stays at or below 0.001.

### Shop and content upgrade notes

- One migration adds products, orders, order items and contact messages: run `npm run db:deploy`, then
  `npm run db:seed` to add the eight sample products (existing data is not touched).
- The sample products, prices, culture notes, tutorials and checklists are starting content: review them before launch.
  Products are edited in the admin panel; the other texts live in `src/content/`.

### December 2026 content update

- 22 more destinations in 20 countries (11 of them new: Canada, Croatia, Greece, Iceland, Italy, Japan, Morocco,
  New Zealand, Peru, Spain and Thailand), with culture notes for each new country. The trips are in
  `prisma/seed-destinations-2026-12.mjs`; no migration is needed.
- Run `npm run db:seed`. It adds the trips once per database and records that in the activity log, so a trip
  deleted in the admin panel later is not added back. Slugs that already exist are skipped.
- Each trip has its photo in `public/images/destinations/` (freely licensed photos from Wikimedia Commons, 1920 px
  wide, credited on `/credits`). If a trip's photo file is missing, the seed adds that trip as a hidden draft;
  running `npm run db:seed` again once the file is in place publishes it, unless someone edited the trip in the
  admin panel.
- The admin destination form suggests the country names already in use, so filters and culture notes stay consistent.

### Redesign upgrade notes

- Two migrations add stay pages, destination highlights and password recovery: run `npm run db:deploy`.
- Then run `npm run db:seed`. Besides filling empty tables it backfills the new fields (stay slugs, amenities,
  highlights) and switches seeded stays and stories that still use the original low-resolution photos to the new
  photography. Rows whose image you changed in the admin panel are never touched.
- Public pages are cached; after seeding, restart the server or wait up to an hour for the new content to appear.
- The original image files are kept in `public/images` so older deployments keep working until they are re-seeded.

---

## Photo credits

Photo and font credits are listed on the `/credits` page (source: `src/lib/credits.js`). The new stay and story
photographs come from the Freepik stock library under its free license, which requires the attribution shown there.
The 22 destination photos added in December 2026 come from Wikimedia Commons under Creative Commons licenses
(mostly CC BY-SA, one CC0); each entry names the photographer and links the photo and its license. Keep that page
(or another visible credit) if you reuse any of them. The remaining photographs were supplied with the original
Travify project.

---

## Known limitations

These need external services or business decisions and are intentionally **not** simulated:

- **Email delivery** is not configured. Booking updates reach signed-in travellers as in-app notifications; staff can
  email guests from the booking page (`mailto:`). Adding an email provider (e.g. Resend, Postmark, SES) would enable
  confirmation emails and fully self-service password reset.
- **Payments** are not part of the flow: bookings and shop orders are requests that the team confirms by email, as
  stated on the site. Delivery costs are agreed per order. Adding a payment provider (e.g. Stripe) would allow paying
  online.
- **Account deletion and email changes** are handled by the team on request (the privacy page says so); there is no
  self-service button yet.
- **Password recovery is assisted:** without email delivery, a request from *Forgot password?* appears in the admin
  panel, where an administrator creates a one-time link and sends it to the traveller (the panel offers an
  *Email link* button that opens the team's mail app).
- **Social links** are hidden until their URLs are entered in *Site settings* (the original placeholders pointed nowhere).
