import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Travify stores about you, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    title: "What we store",
    list: [
      "Account: your name, your email address and a scrambled version of your password that we can't read.",
      "Bookings and orders: the details you enter in the form, so we can arrange them.",
      "Messages: what you write in the contact form and the email address to reply to.",
      "Newsletter: your email address.",
    ],
  },
  {
    title: "Cookies",
    list: [
      "One keeps you signed in for up to 30 days.",
      "One remembers what is in your cart.",
      "One lets this browser open bookings you made without an account.",
    ],
    after:
      "We don't use advertising or tracking cookies. Checklist ticks are saved in your browser and never sent to us.",
  },
  {
    title: "Your network address",
    text: "When you send a form we note your IP address, only to stop automated abuse. It is cleared automatically, usually within an hour or so.",
  },
  {
    title: "Who sees it",
    text: "The people at Travify who handle your request. We don't sell your details. To run a trip, we pass on what your guide or hotel needs, such as your name and dates.",
  },
  {
    title: "Having it removed",
    text: "You can delete your account on your account page. To remove a booking, an order, a message or a newsletter address, write to us.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Privacy">What we store about you, why, and how to have it removed.</PageHeader>
      <div className="wrap">
        <div className="max-w-[65ch] space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-3xl">{section.title}</h2>
              {section.text && <p className="mt-2">{section.text}</p>}
              {section.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-lagoon">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.after && <p className="mt-3">{section.after}</p>}
            </section>
          ))}
          <p>
            Questions? Write to{" "}
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>{" "}
            or{" "}
            <Link href="/contact" className="link">
              send a message
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
