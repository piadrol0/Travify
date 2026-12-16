// Site-wide metadata and static marketing copy (edit here to change wording on the site).

export const SITE_NAME = "Travify";
export const SITE_TAGLINE = "Explore The World";
export const SITE_DESCRIPTION =
  "Travify helps you discover hand-picked destinations, top stays and travel stories, and book your next trip in minutes.";

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Destinations" },
  { href: "/#stays", label: "Stays" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About Us" },
  { href: "/#contact", label: "Contact" },
];

export const ADVENTURES = {
  title: "Elevate Your Adventures",
  intro:
    "From coral reefs to alpine lakes, Travify plans every detail so you can focus on the experience. Hand-picked destinations, trusted local guides and flexible bookings make every trip effortless.",
  features: [
    {
      icon: "sun",
      title: "Diving and Snorkeling",
      text: "Explore coral reefs and crystal-clear lagoons with certified instructors and quality gear.",
    },
    {
      icon: "user",
      title: "Professional Tour Guide",
      text: "Local experts who know the stories, shortcuts and hidden spots of every destination.",
    },
    {
      icon: "camera",
      title: "Memorable",
      text: "Moments worth keeping, from sunrise hikes to candle-lit dinners by the sea.",
    },
    {
      icon: "star",
      title: "Easy and Comfy",
      text: "Simple online booking, flexible dates and comfortable stays at every stop.",
    },
  ],
};

export const CONTACT_COPY = {
  titleLine1: "Reach Out Anytime",
  titleLine2: "For Trips Or Info",
  text: "Leave your email and our travel team will get in touch with trip ideas, seasonal offers and answers to your questions.",
};

export const FOOTER_COPY = {
  headline: "Your Next Journey Starts Here",
  subline: "Hand-Picked Destinations, Trusted Guides And Stays You Will Love",
};

export const FOOTER_COLUMNS = [
  {
    title: "General",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About Us" },
      { href: "/about#how-it-works", label: "How It Works" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/destinations", label: "Destinations" },
      { href: "/blog?category=culture", label: "Culture" },
    ],
  },
  {
    title: "Resource",
    links: [
      { href: "/blog?category=guides", label: "Travel Guides" },
      { href: "/about#faq", label: "FAQ" },
      { href: "/#contact", label: "Contact" },
    ],
  },
];
