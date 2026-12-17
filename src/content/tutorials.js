// Step-by-step guides. Steps are a real sequence, so they are shown numbered.

/**
 * @typedef {{ slug: string, title: string, summary: string, minutes: number,
 *   steps: { title: string, body: string }[], next: { label: string, href: string } }} Tutorial
 */

/** @type {Tutorial[]} */
export const tutorials = [
  {
    slug: "find-and-book-a-trip",
    title: "Find and book a trip on Travify",
    summary: "From a vague idea to a booking request, without an email thread.",
    minutes: 3,
    steps: [
      {
        title: "Start with the trip finder",
        body: "On the home page or the Destinations page, type a place, add the date you would like to travel and choose a landscape. You can leave any of them empty.",
      },
      {
        title: "Narrow the list",
        body: "Use the landscape buttons above the results, or sort by price or name. Remove a filter with its cross, or clear them all to see every trip again.",
      },
      {
        title: "Read the trip page",
        body: "Each trip lists its highlights, what's included, how many days it takes and the price per person, so you can compare before you ask.",
      },
      {
        title: "Request your dates",
        body: "Select Request booking, choose a travel date and the number of guests, and add a message if you have questions. Nothing is paid on the website.",
      },
      {
        title: "Follow your booking",
        body: "You get a reference such as TRV-7KQ2M9 straight away, and the team confirms within 24 hours. If you were signed in, the booking appears in My account, where you can cancel it while it is still pending.",
      },
    ],
    next: { label: "Find a destination", href: "/destinations" },
  },
  {
    slug: "order-from-the-shop",
    title: "Order travel gear from the shop",
    summary: "How a shop order works when nothing is charged online.",
    minutes: 2,
    steps: [
      {
        title: "Fill your cart",
        body: "Select Add to cart on any product. The bag icon at the top of the page shows how many items you have.",
      },
      {
        title: "Check quantities",
        body: "Open the cart to change how many of each item you want, or remove one. The total updates as you go.",
      },
      {
        title: "Send the order request",
        body: "Enter your name, email and delivery address, then send the request. You get a reference such as ORD-4FJ8KP on the next page.",
      },
      {
        title: "Confirm with the team",
        body: "We reply by email within one working day with the delivery cost and how to pay. Nothing is charged until you agree.",
      },
      {
        title: "Track the order",
        body: "If you ordered while signed in, the order and its status appear in My account. You can cancel it there until it is confirmed.",
      },
    ],
    next: { label: "Visit the shop", href: "/shop" },
  },
  {
    slug: "plan-a-first-solo-trip",
    title: "Plan your first solo trip",
    summary: "Seven decisions, in the order that makes each one easier.",
    minutes: 5,
    steps: [
      { title: "Choose a place that is easy to leave", body: "Good transport gives you confidence. If you don't like a place, you can simply move on." },
      { title: "Go for five to seven days", body: "That is long enough to settle in and short enough not to feel like a test." },
      { title: "Book the first two nights", body: "Know exactly where you are going when you land. Leave some of the rest open." },
      { title: "Arrive in daylight", body: "Everything is easier to find, and the first walk is a pleasure rather than a search." },
      { title: "Share your plan", body: "Send one person your flights and addresses, and agree on a day to check in." },
      {
        title: "Plan one thing with other people",
        body: "A walking tour, a boat trip or a cooking class on the second day gives you someone to compare notes with.",
      },
      { title: "Keep one evening empty", body: "You will hear about something worth doing. Leave room for it." },
    ],
    next: { label: "Open the before-you-go checklist", href: "/free-content/before-you-go-checklist" },
  },
  {
    slug: "better-beach-photos",
    title: "Take better photos at the beach",
    summary: "Bright sand and water confuse every camera, including your phone. Here is how to help it.",
    minutes: 4,
    steps: [
      {
        title: "Go early or late",
        body: "In the first and last hour of sun the light is low and warm, and the sand shows its texture. At midday everything looks flat.",
      },
      { title: "Clean the lens", body: "Salt and sunscreen leave a film that makes pictures hazy. Wipe it with a soft cloth every time." },
      {
        title: "Set the brightness yourself",
        body: "Tap on the sky, then slide the exposure down a little. It is easier to brighten a dark photo later than to rescue a white one.",
      },
      {
        title: "Put something in the foreground",
        body: "A boat, a rock or a line of footprints gives the picture depth and shows how big the place is.",
      },
      { title: "Keep the horizon level", body: "Turn on the grid in your camera settings and line the sea up with it." },
    ],
    next: { label: "Find a beach trip", href: "/destinations?landscape=beach" },
  },
];

export function getTutorial(slug) {
  return tutorials.find((t) => t.slug === slug) || null;
}
