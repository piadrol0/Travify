import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { PiBag, PiBell, PiEnvelopeSimple, PiMagnifyingGlass, PiUser } from "react-icons/pi";
import { mainNav } from "@/content/site";
import { getUser } from "@/server/auth";
import { countUnread } from "@/server/notifications";
import { getCart } from "@/server/orders";
import { plural } from "@/lib/format";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

const iconLink =
  "relative grid size-11 place-items-center rounded-full text-2xl text-ink transition-colors hover:bg-shallows";

function IconLinks({ unread = 0, items = 0, name }: { unread?: number; items?: number; name?: string }) {
  const badge =
    "absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-buoy px-1 text-xs font-semibold leading-none text-ink";
  return (
    <>
      <Link
        href="/notifications"
        className={iconLink}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      >
        <PiBell aria-hidden="true" />
        {unread > 0 && (
          <span className={badge} aria-hidden="true">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </Link>
      <Link href="/cart" className={iconLink} aria-label={items ? `Cart, ${plural(items, "item")}` : "Cart"}>
        <PiBag aria-hidden="true" />
        {items > 0 && (
          <span className={badge} aria-hidden="true">
            {items}
          </span>
        )}
      </Link>
      <Link
        href={name ? "/account" : "/login"}
        className="btn btn-quiet ml-2 hidden min-h-11 max-w-44 px-4 sm:inline-flex"
      >
        <PiUser aria-hidden="true" className="shrink-0 text-xl" />
        <span className="truncate">{name ?? "Sign in"}</span>
      </Link>
    </>
  );
}

async function LiveIconLinks() {
  const [user, cart] = await Promise.all([getUser(), getCart()]);
  return (
    <IconLinks
      name={user?.name.split(" ")[0]}
      unread={user ? await countUnread(user.id) : 0}
      items={cart.reduce((sum, line) => sum + line.quantity, 0)}
    />
  );
}

function Search({ className = "" }: { className?: string }) {
  return (
    <Form action="/destinations" role="search" aria-label="Search the site" className={`relative ${className}`}>
      <input
        name="q"
        type="search"
        aria-label="Search destinations"
        placeholder="Search destinations"
        className="h-11 w-full rounded-full border border-field bg-white pl-4 pr-12 placeholder:text-ink-soft"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-0.5 top-0.5 grid size-10 place-items-center rounded-full text-xl hover:bg-shallows"
      >
        <PiMagnifyingGlass aria-hidden="true" />
      </button>
    </Form>
  );
}

export function Header() {
  return (
    <header className="relative z-20 bg-white">
      <div className="wrap flex h-18 items-center gap-4">
        <Link href="/" aria-label="Travify home" className="rounded text-lagoon">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden lg:block">
          <ul className="flex gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="rounded-full px-3 py-2 font-semibold hover:bg-shallows">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Search className="ml-auto hidden w-60 md:block" />
        <div className="ml-auto flex items-center md:ml-0">
          <Link href="/contact" className={`${iconLink} max-sm:hidden`} aria-label="Contact us">
            <PiEnvelopeSimple aria-hidden="true" />
          </Link>
          <Suspense fallback={<IconLinks />}>
            <LiveIconLinks />
          </Suspense>
          <MobileMenu>
            <Search className="md:hidden" />
            <nav aria-label="Menu" className="mt-4">
              <ul>
                {[
                  ...mainNav,
                  { label: "Your account", href: "/account" },
                  { label: "Find a booking", href: "/bookings" },
                  { label: "Contact", href: "/contact" },
                ].map((item) => (
                  <li key={item.href} className="border-b border-line last:border-0">
                    <Link href={item.href} className="block py-3.5 text-xl font-semibold">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
