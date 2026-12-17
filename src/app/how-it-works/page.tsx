import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Steps } from "@/components/steps";

export const metadata: Metadata = {
  title: "How it works",
  description: "How booking with Travify works, from choosing a place to travelling, and what happens if plans change.",
  alternates: { canonical: "/how-it-works" },
};

const steps = [
  {
    title: "Choose a place and a month",
    body: "Search by place, dates or landscape. Every destination shows the months when it is at its best.",
  },
  {
    title: "Request your dates",
    body: "Pick a start date and say who is coming. You see the full price before you send anything, and you don't pay on the website.",
  },
  {
    title: "We confirm",
    body: "We check your dates and update your booking page. If you have an account, you also get a notification on the site.",
  },
  { title: "Arrange payment", body: "Once your dates are confirmed we contact you to agree how and when to pay." },
  {
    title: "Go",
    body: "Use the free checklists to pack and prepare, then read the notes on local customs on the way there.",
  },
];

const questions = [
  {
    q: "Do I need an account?",
    a: "No. You can book as a guest and open your booking later with its reference and your email. An account keeps everything in one place and shows notifications.",
  },
  {
    q: "Can I cancel?",
    a: "Yes. Open your booking and select Cancel booking at any time before the start date. If you have already paid, contact us about a refund.",
  },
  {
    q: "Can I travel outside the best months?",
    a: "Yes, you can request any date. We tell you on the booking form if the month is outside the best season so there are no surprises.",
  },
  { q: "Are flights included?", a: "No. Each trip page lists what is included and how to get there." },
  {
    q: "How many people can come?",
    a: "You can book for up to eight travelers online. For a larger group, send us a message.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="pb-24">
      <PageHeader title="How it works">Five steps from an idea to a suitcase by the door.</PageHeader>
      <div className="wrap">
        <Steps steps={steps} />
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/destinations" className="btn btn-primary">
            Find a trip
          </Link>
          <Link href="/bookings" className="btn btn-quiet">
            Find a booking
          </Link>
        </div>
        <section className="mt-20 max-w-3xl">
          <h2 className="text-heading">Common questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {questions.map(({ q, a }) => (
              <details key={q} className="group py-1">
                <summary className="flex min-h-12 items-center justify-between gap-4 py-2 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="text-2xl text-lagoon transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-4">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6">
            Something else?{" "}
            <Link href="/contact" className="link">
              Send us a message
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
