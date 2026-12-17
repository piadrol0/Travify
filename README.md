# Travify

A travel site built with Next.js: search destinations, request a booking, order from the shop, read the blog, and
manage it all from an account or the admin page.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database is created on first use at `data/travify.db`, so there is nothing else to set
up.

For production:

```bash
npm run build
npm start
```

## Become an admin

1. Create an account on the site.
2. Run `npm run make-admin -- you@example.com`.
3. Open `/admin` to confirm bookings, complete orders, answer messages and see newsletter sign-ups.

If someone forgets their password, `npm run reset-password -- them@example.com` prints a temporary one.

## Change the content

Everything people read is in `src/content`. Photos are in `src/images`.

| File | What it holds |
| --- | --- |
| `site.ts` | Email, phone, social media links, menus |
| `destinations.ts` | Trips, prices, best months |
| `stays.ts` | Places to stay, prices, number of rooms |
| `posts.ts` | Blog articles |
| `products.ts` | Shop items and prices |
| `experiences.ts`, `culture.ts`, `glossary.ts`, `tutorials.ts`, `resources.ts` | The other pages |

A new entry gets its own page, appears in search and is added to the sitemap. To show a social media account, set its
`href` in `site.ts`. Until then, the icon opens the contact page.

## Before going live

- **Prices and trip details are samples.** Check every one in `destinations.ts`, `stays.ts` and `products.ts`.
- **No payments are taken.** Bookings and orders are requests. You arrange payment with the customer.
- **No emails are sent.** Customers see updates on the site. Check `/admin` for new bookings and messages.
- **Set `NEXT_PUBLIC_SITE_URL`** to the real address before building. See `.env.example`.
- **Choose where the database lives.** The file in `data/` works on a server with a permanent disk. Services such as
  Vercel don't keep files, so create a [Turso](https://turso.tech) database there and set `DATABASE_URL` and
  `DATABASE_AUTH_TOKEN`.

## Checks

| Command | What it does |
| --- | --- |
| `npm run lint` | Code style and common mistakes |
| `npm run typecheck` | TypeScript |
| `npm run check:links -- http://localhost:3000` | Follows every link on the running site and reports broken ones |

## How it is organised

```
src/app          Pages
src/components   Shared parts of pages
src/content      Text, prices and other content
src/server       Database, sign-in, bookings, orders
src/server/actions   What happens when a form is sent
src/proxy.ts     Returns a 404 for addresses that don't exist
scripts          Commands for the site owner
Media            Original files that the site doesn't use
```
