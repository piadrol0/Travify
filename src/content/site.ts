/** Business details shown across the site. Edit them here. */
export const site = {
  name: "Travify",
  tagline: "Explore the world with Travify",
  description:
    "Small-group trips to nine places worth the journey, with honest advice on when to go. Search by place, date or landscape and request your dates online.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "armanem84@gmail.com",
  phone: "(+98) 933 12 19 688",
  phoneHref: "tel:+989331219688",
  location: "Tehran, Iran",
};

/**
 * Social profiles. Set `href` to the full profile address once an account
 * exists. Until then the icon links to the contact page instead.
 */
export const socials: { name: string; href: string | null }[] = [
  { name: "Facebook", href: null },
  { name: "Twitter", href: null },
  { name: "Instagram", href: null },
  { name: "LinkedIn", href: null },
];

export const mainNav = [
  { label: "Destinations", href: "/destinations" },
  { label: "Experiences", href: "/experiences" },
  { label: "Stays", href: "/stays" },
  { label: "Blog", href: "/blog" },
  { label: "Shop", href: "/shop" },
];

export const footerNav = [
  {
    title: "General",
    links: [
      { label: "Home", href: "/" },
      { label: "About us", href: "/about" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Shop", href: "/shop" },
      { label: "Culture", href: "/culture" },
      { label: "Stays", href: "/stays" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Free content", href: "/free-content" },
      { label: "Glossary", href: "/glossary" },
      { label: "Tutorials", href: "/tutorials" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];
