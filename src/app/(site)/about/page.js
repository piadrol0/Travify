import Image from "next/image";
import Link from "next/link";
import { IoAddOutline } from "react-icons/io5";
import PageHero from "@/components/site/PageHero";
import adventures from "@/assets/adventures.jpg";
import styles from "./about.module.css";

export const metadata = {
  title: "About Us",
  description: "Who we are, how booking with Travify works, and answers to common questions.",
  alternates: { canonical: "/about" },
};

const STEPS = [
  { n: "01", title: "Discover", text: "Search by city, landscape or date and explore hand-picked destinations and stays." },
  { n: "02", title: "Request", text: "Send a booking request in under a minute. No payment is taken at this stage." },
  { n: "03", title: "Confirm", text: "Our team checks availability and confirms your trip and final price by email." },
  { n: "04", title: "Travel", text: "Pack your bags. Local guides and partners take care of the details on the ground." },
];

const FAQ = [
  {
    q: "Do I pay when I send a booking request?",
    a: "No. A booking request is free and non-binding. We confirm availability and the final price first; payment details follow in the confirmation email.",
  },
  {
    q: "How quickly will my booking be confirmed?",
    a: "Most requests are reviewed within 24 hours. You can follow the status of every request in My account when you book while signed in.",
  },
  {
    q: "Do I need an account to book?",
    a: "No, guests can book with just a name and email address. An account lets you see all your bookings and receive status updates in one place.",
  },
  {
    q: "Can I change or cancel a request?",
    a: "Yes. Pending requests can be cancelled from My account. For changes to a confirmed trip, reply to your confirmation email or contact us.",
  },
  {
    q: "How do I contact the Travify team?",
    a: "Use the contact form at the bottom of any page or reach us by the email and phone number listed in the footer.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Travel Made Personal"
        subtitle="Travify connects curious travellers with remarkable places — and the people who know them best."
        crumbs={[{ href: "/", label: "Home" }, { label: "About Us" }]}
      />

      <section className={styles.intro} aria-labelledby="about-title">
        <div>
          <h2 id="about-title">Who we are</h2>
          <p>
            Travify started with a simple idea: planning a trip should be as enjoyable as taking it. We hand-pick every
            destination and stay, work with trusted local guides, and keep booking simple, transparent and flexible.
          </p>
          <p>
            Whether you are travelling solo for the first time or planning a family escape, our team is here to help you
            find the right place at the right time — and to make sure every detail is taken care of.
          </p>
          <Link href="/destinations" className="tv-btn tv-btn-dark">
            Explore destinations
          </Link>
        </div>
        <div className={styles.picture}>
          <Image src={adventures} alt="Boats moored by a small tropical island" fill placeholder="blur" sizes="(max-width: 900px) 90vw, 40vw" className={styles.img} />
        </div>
      </section>

      <section id="how-it-works" className={styles.steps} aria-labelledby="how-title">
        <h2 id="how-title">How It Works</h2>
        <ol>
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className={styles.stepNumber} aria-hidden="true">
                {s.n}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className={styles.faq} aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        <div className={styles.faqList}>
          {FAQ.map((item) => (
            <details key={item.q} className={styles.faqItem}>
              <summary>
                {item.q}
                <IoAddOutline aria-hidden="true" className={styles.faqIcon} />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
