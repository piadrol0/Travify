export type Tutorial = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  steps: { title: string; body: string }[];
  next: { label: string; href: string };
};

export const tutorials: Tutorial[] = [
  {
    slug: "find-and-book-a-trip",
    title: "Find and book a trip on Travify",
    summary: "From a vague idea to a confirmed booking, without an email thread.",
    minutes: 3,
    steps: [
      {
        title: "Start with your dates",
        body: "Enter the dates you can travel on the Destinations page. You will only see places where those months are good, so you can't pick the rainy season by accident.",
      },
      {
        title: "Narrow it by landscape",
        body: "Choose beaches, mountains, fjords, lakes, wild coast or cities. Clear the filter at any time to see everything again.",
      },
      {
        title: "Read the season note",
        body: "Open a trip and look at the strip of twelve months. The note below it explains what changes during the year.",
      },
      {
        title: "Request your dates",
        body: "Select Book now, choose a start date and the number of travelers, and send it. You don't pay anything on the website.",
      },
      {
        title: "Follow your booking",
        body: "You get a reference number straight away. If you have an account, the booking appears on your account page, where you can also cancel it.",
      },
    ],
    next: { label: "See all destinations", href: "/destinations" },
  },
  {
    slug: "plan-a-first-solo-trip",
    title: "Plan your first solo trip",
    summary: "Seven decisions, in the order that makes each one easier.",
    minutes: 5,
    steps: [
      {
        title: "Choose a place that is easy to leave",
        body: "Good transport gives you confidence. If you don't like a place, you can simply move on.",
      },
      {
        title: "Go for five to seven days",
        body: "That is long enough to settle in and short enough not to feel like a test.",
      },
      {
        title: "Book the first two nights",
        body: "Know exactly where you are going when you land. Leave some of the rest open.",
      },
      {
        title: "Arrive in daylight",
        body: "Everything is easier to find, and the first walk is a pleasure rather than a search.",
      },
      { title: "Share your plan", body: "Send one person your flights and addresses, and agree on a day to check in." },
      {
        title: "Plan one thing with other people",
        body: "A walking tour, a boat trip or a cooking class on day two gives you someone to compare notes with.",
      },
      { title: "Keep one evening empty", body: "You will hear about something worth doing. Leave space for it." },
    ],
    next: { label: "Print the pre-departure checklist", href: "/free-content/before-you-go-checklist" },
  },
  {
    slug: "better-beach-photos",
    title: "Take better photos at the beach",
    summary: "Bright sand and water confuse every camera, including your phone. Here is how to help it.",
    minutes: 4,
    steps: [
      {
        title: "Go early or late",
        body: "In the first and last hour of sun the light is low and warm, and the sand shows its texture. At midday everything is flat.",
      },
      {
        title: "Clean the lens",
        body: "Salt and sunscreen leave a film that makes pictures hazy. Wipe it with a soft cloth every time.",
      },
      {
        title: "Set the brightness yourself",
        body: "Tap on the sky, then slide the exposure down a little. It is easier to brighten a dark photo later than to rescue a white one.",
      },
      {
        title: "Put something in the foreground",
        body: "A boat, a rock or a line of footprints gives the picture depth and shows how big the place is.",
      },
      {
        title: "Keep the horizon level",
        body: "Turn on the grid in your camera settings and line the sea up with it.",
      },
    ],
    next: { label: "Find a beach", href: "/destinations?type=beach" },
  },
];

export const getTutorial = (slug: string) => tutorials.find((t) => t.slug === slug);
