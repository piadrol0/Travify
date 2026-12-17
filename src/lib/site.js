// Site-wide metadata and static marketing copy (edit here to change wording on the site).

export const SITE_NAME = "Travify";
export const SITE_TAGLINE = "Explore The World";
export const SITE_DESCRIPTION =
  "Travify helps you discover hand-picked destinations, top stays and travel stories, and book your next trip in minutes.";

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/** Desktop header navigation. */
export const PRIMARY_NAV = [
  { href: "/destinations", label: "Destinations" },
  { href: "/stays", label: "Stays" },
  { href: "/blog", label: "Stories" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Mobile menu: home first, then the primary navigation. */
export const NAV_LINKS = [{ href: "/", label: "Home" }, ...PRIMARY_NAV];

/** Mobile menu: smaller links under the main navigation (the same pages as the footer's Help column). */
export const MENU_EXTRAS = [
  { href: "/tutorials", label: "Tutorials" },
  { href: "/culture", label: "Culture notes" },
  { href: "/free-content", label: "Free checklists" },
  { href: "/glossary", label: "Travel glossary" },
  { href: "/about#faq", label: "FAQ" },
];

export const ADVENTURES = {
  title: "Elevate your adventures",
  intro:
    "From coral reefs to alpine lakes, Travify plans every detail so you can focus on the experience. Hand-picked destinations, trusted local guides and flexible bookings make every trip effortless.",
  features: [
    {
      icon: "sun",
      title: "Diving and snorkelling",
      text: "Explore coral reefs and crystal-clear lagoons with certified instructors and quality gear.",
    },
    {
      icon: "user",
      title: "Professional tour guides",
      text: "Local experts who know the stories, shortcuts and hidden spots of every destination.",
    },
    {
      icon: "camera",
      title: "Memorable moments",
      text: "Moments worth keeping, from sunrise hikes to candle-lit dinners by the sea.",
    },
    {
      icon: "star",
      title: "Easy and comfortable",
      text: "Simple online booking, flexible dates and comfortable stays at every stop.",
    },
  ],
};

export const CONTACT_COPY = {
  titleLine1: "Reach out anytime",
  titleLine2: "for trips or info",
  text: "Get trip ideas and seasonal offers from our travel team, or reach us directly — we answer every message.",
};

export const FOOTER_COPY = {
  headline: "Your next journey starts here.",
  subline: "Hand-picked destinations, trusted guides and stays you will love.",
};

export const FOOTER_COLUMNS = [
  {
    title: "Travify",
    links: [
      { href: "/about", label: "About us" },
      { href: "/about#how-it-works", label: "How it works" },
      { href: "/shop", label: "Travel shop" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/destinations", label: "Destinations" },
      { href: "/stays", label: "Stays" },
      { href: "/blog", label: "Travel stories" },
      { href: "/blog?category=guides", label: "Travel guides" },
      { href: "/culture", label: "Culture notes" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/about#faq", label: "FAQ" },
      { href: "/tutorials", label: "Tutorials" },
      { href: "/free-content", label: "Free checklists" },
      { href: "/glossary", label: "Travel glossary" },
      { href: "/account", label: "My bookings" },
    ],
  },
];

/** Small links in the footer's bottom bar. */
export const FOOTER_LEGAL = [
  { href: "/privacy", label: "Privacy" },
  { href: "/credits", label: "Photo credits" },
];
