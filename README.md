# Travify

Travify is a travel website where visitors discover hand-picked destinations, top stays and travel stories,
and send booking requests that the Travify team manages from a secure admin panel.

This branch is the second-generation version of the site: the original Create React App single page
was migrated to **Next.js 16 (App Router)** with a PostgreSQL backend. The original look and layout
are kept, and every button, form and link now does something.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Admin panel](#admin-panel)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Security](#security)
- [Migration notes](#migration-notes)
- [Known limitations](#known-limitations)

---

## Features

**Public website**

| Area | What it does |
| --- | --- |
| Header | Live search with suggestions (destinations + stories), contact link, notification bell with unread count, slide-in menu with account actions |
| Hero | “Explore The World With Travify” with a *See More* link to all destinations |
| Trip finder | *City or address · Add Dates · Landscape Type* → filtered destination results (the chosen date pre-fills bookings) |
| Recommended Destination | Carousel of featured destinations from the database; *Booking Now* opens the booking dialog, the arrow opens the detail page |
| Elevate Your Adventures | Feature highlights (copy in `src/lib/site.js`) |
| Top Stay Picks | Interactive card deck (previous / next / keyboard) with *Book this stay* |
| Stories | Latest blog posts; full blog with categories, search and pagination |
| Testimonials | Auto-playing quote carousel with ratings |
| Reach Out Anytime | Newsletter / contact sign-up stored in the database |
| Footer | Contact details and social links editable from the admin panel, real navigation links |
| Destinations | Search, landscape filter, sorting, pagination, detail pages with booking card and related trips |
| Accounts | Sign up, sign in, *My account* with bookings, cancellation of pending requests, notifications, profile and password change |
| Booking | Validated booking requests (destinations and stays) with reference numbers such as `TRV-7KQ2M9`, estimated totals and rate limiting |
| System pages | 404 page in the original style, error boundaries, SEO metadata, Open Graph image, sitemap, robots, web manifest |

**Admin panel** (`/admin`) — see [Admin panel](#admin-panel).

---

## Tech stack

- **Next.js 16** (App Router, Server Components, Server Actions, Turbopack) and **React 19**, written in JavaScript
- **PostgreSQL** with **Prisma 7** (`@prisma/adapter-pg` driver adapter)
- **Zod** for validation, **Swiper** for carousels, **react-icons**, Bootstrap *reboot* only (the rest of Bootstrap, MUI, Emotion, styled-components, GSAP and Tailwind were unused and have been removed)
- CSS Modules per component with shared design tokens in `src/app/globals.css`; Poppins is self-hosted with `next/font`
- Tests: Node's built-in test runner (unit) and Playwright (end-to-end)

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

Covers password hashing, validation schemas, safe redirects, CSV escaping, formatting and admin list helpers.

### End-to-end tests

The Playwright suite (42 tests) runs against a production build on port 3100 and a **separate database**:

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

What is covered: every public page (status, title, console errors, broken images, horizontal overflow at 320/768/1440 px),
search and suggestions, filters, sorting, pagination, stay deck, menu drawer, notifications, newsletter, guest and stay
bookings with validation, sign-up/sign-in/sign-out, password change, booking cancellation, login rate limiting, open-redirect
protection, admin access control (anonymous, traveller, editor, admin), user deactivation revoking sessions, destination
CRUD with image upload, posts, testimonials, stays visibility, booking status workflow with traveller notification,
CSV exports, subscribers, site settings and the activity log.

---

## Admin panel

Open `/admin` (the menu drawer also links to it for staff). Roles:

| Role | Access |
| --- | --- |
| **Traveller** (`USER`) | Website account only (`/account`). |
| **Editor** (`EDITOR`) | Dashboard, bookings (view/update), destinations, stays, blog posts, testimonials, subscribers, activity log. |
| **Administrator** (`ADMIN`) | Everything above plus users, site settings and deleting bookings. |

Modules:

- **Dashboard** — pending bookings, bookings in the last 30 days with trend, confirmed booking value, subscribers,
  30-day bookings chart, status breakdown, most requested trips, latest requests, recent activity and database status.
- **Bookings** — search (reference, guest, email, trip), status filter, sortable columns, pagination, CSV export, detail page
  with guest/trip data, status workflow (Pending → Confirmed / Cancelled / Completed), internal notes and history.
  Signed-in travellers receive an in-app notification on every status change.
- **Destinations / Stays / Blog posts / Testimonials** — create, edit, delete (with confirmation), publish/hide,
  featured flag, ordering, image upload (JPEG, PNG, WebP, AVIF, GIF ≤ 5 MB, verified by file signature).
  Changes appear on the website immediately (cache tags are invalidated on save).
- **Subscribers** — search, CSV export, removal.
- **Users** (admin) — create team members, change roles, reset passwords, deactivate (signs the user out everywhere), delete.
  You cannot demote or delete yourself, and the last active administrator is protected.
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
public/images/          destination, stay, blog and people images
scripts/                create-admin.mjs
src/
  app/
    (site)/             public pages: home, destinations, blog, about, account
    (auth)/             login, signup
    admin/              admin panel pages and _actions (Server Actions)
    actions/            public Server Actions (auth, booking, newsletter, account)
    api/                me, search, media, health, admin CSV exports
  assets/               logo, hero and section images, Poppins font files
  components/           site, home, destinations, blog, booking, account, admin, ui
  lib/                  db, session/auth, validation, rate limiting, data queries, helpers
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
- **Rate limiting** (PostgreSQL, multi-instance safe) for sign-in (per IP and per email), sign-up, bookings and newsletter.
- **Validation** of every input with Zod; output is rendered as text (no raw HTML), JSON-LD is escaped.
- Server Actions include Next.js built-in CSRF protection (Origin check); admin CSV exports neutralise spreadsheet formulas.
- Uploads are checked by file signature (no SVG), served with `nosniff` and a restrictive CSP.
- Security headers: Content-Security-Policy, X-Frame-Options/frame-ancestors, Referrer-Policy, Permissions-Policy, HSTS (production).
- Open-redirect protection for `?next=` after login; guest bookings are never attached to accounts by email
  (email ownership is not verified).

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
- Lighthouse (mobile emulation, production build): home 96–97 performance / 100 accessibility / 100 best practices / 100 SEO; destinations, blog and about 92–96 / 100 / 100 / 100; CLS 0 on all audited pages.

---

## Known limitations

These need external services or business decisions and are intentionally **not** simulated:

- **Email delivery** is not configured. Booking updates reach signed-in travellers as in-app notifications; staff can
  email guests from the booking page (`mailto:`). Adding an email provider (e.g. Resend, Postmark, SES) would enable
  confirmation emails and self-service password reset.
- **Payments** are not part of the flow: bookings are requests that the team confirms, as stated on the site.
- **Password reset** for travellers is done by an administrator (Users → reset password) until email is configured.
- **Social links** are hidden until their URLs are entered in *Site settings* (the original placeholders pointed nowhere).
- The logo file (`src/assets/logo.svg`) renders the wordmark as “Travyl”; replace the asset if that is not intended.
