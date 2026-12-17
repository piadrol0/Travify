import Link from "next/link";
import { cacheLife } from "next/cache";
import { PiFacebookLogo, PiInstagramLogo, PiLinkedinLogo, PiTwitterLogo } from "react-icons/pi";
import { footerNav, site, socials } from "@/content/site";
import { Logo } from "./logo";

const icons: Record<string, typeof PiFacebookLogo> = {
  Facebook: PiFacebookLogo,
  Twitter: PiTwitterLogo,
  Instagram: PiInstagramLogo,
  LinkedIn: PiLinkedinLogo,
};

async function Copyright() {
  "use cache";
  cacheLife("days");
  return (
    <p>
      © {new Date().getFullYear()} {site.name}
    </p>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm font-display text-2xl font-semibold leading-tight">
            The right place, in the right month.
          </p>
          <address className="mt-6 not-italic leading-loose text-shallows">
            <a href={`mailto:${site.email}`} className="underline underline-offset-4 hover:text-white">
              {site.email}
            </a>
            <br />
            <a href={site.phoneHref} className="underline underline-offset-4 hover:text-white">
              {site.phone}
            </a>
            <br />
            {site.location}
          </address>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {footerNav.map((column) => (
            <div key={column.title}>
              <h2 className="text-xl">{column.title}</h2>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-shallows hover:text-white hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-4 border-t border-lagoon py-6 text-shallows">
        <Copyright />
        <ul className="flex gap-1">
          {socials.map(({ name, href }) => {
            const Icon = icons[name];
            const className = "grid size-11 place-items-center rounded-full text-2xl hover:bg-lagoon hover:text-white";
            return (
              <li key={name}>
                {href ? (
                  <a href={href} className={className} aria-label={`Travify on ${name}`} rel="noopener">
                    <Icon aria-hidden="true" />
                  </a>
                ) : (
                  <Link href="/contact#social" className={className} aria-label={name}>
                    <Icon aria-hidden="true" />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
