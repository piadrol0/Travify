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
  { title: "Discover", text: "Search by place, landscape or date and explore hand-picked destinations and stays." },
  { title: "Request", text: "Send a booking request in under a minute. No payment is taken at this stage." },
  { title: "Confirm", text: "Our team checks availability and confirms your trip and final price by email." },
  { title: "Travel", text: "Pack your bags. Local guides and partners take care of the details on the ground." },
];

const PROMISES = [
  { title: "Hand-picked by people", text: "Every destination and stay is checked by our team or a partner we know personally." },
  { title: "Real people", text: "A travel specialist reviews each request and answers your questions directly." },
  { title: "Clear pricing", text: "You see an estimate up front and confirm the final price before paying anything." },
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
    q: "How do shop orders work?",
    a: "Add travel gear to your cart and send an order request. Nothing is charged on the website: we confirm stock, delivery cost and payment by email, and ship once you have paid. Signed-in customers can follow each order and cancel it while it is still pending.",
  },
  {
    q: "I forgot my password. What should I do?",
    a: "Use “Forgot password?” on the sign-in page. Our team verifies the request and sends you a secure link to choose a new password.",
  },
  {
    q: "How do I contact the Travify team?",
    a: "Send us a message from the contact page, or use the email address and phone number listed there and at the bottom of every page. We reply within one working day.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Travel made personal"
        subtitle="Travify connects curious travellers with remarkable places — and the people who know them best."
        crumbs={[{ href: "/", label: "Home" }, { label: "About" }]}
      />

      <section className={`tv-container tv-section ${styles.intro}`} aria-labelledby="about-title">
        <div>
          <h2 id="about-title" className="tv-section-title">
            Who we are
          </h2>
          <div className={styles.prose}>
            <p>
              Travify started with a simple idea: planning a trip should be as enjoyable as taking it. We hand-pick every destination and stay, work
              with trusted local guides, and keep booking simple, transparent and flexible.
            </p>
            <p>
              Whether you are travelling solo for the first time or planning a family escape, our team helps you find the right place at the right time
              — and makes sure every detail is taken care of.
            </p>
          </div>
          <ul className={styles.promises}>
            {PROMISES.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.picture}>
          <Image src={adventures} alt="Boats moored by a small tropical island" fill placeholder="blur" sizes="(max-width: 900px) 92vw, 520px" className={styles.img} />
        </div>
      </section>

      <section id="how-it-works" className={styles.steps} aria-labelledby="how-title">
        <div className="tv-container">
          <h2 id="how-title" className="tv-section-title">
            How it works
          </h2>
          <ol className={styles.stepList}>
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className={styles.stepsCta}>
            <Link href="/destinations" className="tv-btn tv-btn-primary tv-btn-lg">
              Start with a destination
            </Link>
          </div>
        </div>
      </section>

      <section id="faq" className={`tv-container tv-section ${styles.faq}`} aria-labelledby="faq-title">
        <div>
          <h2 id="faq-title" className="tv-section-title">
            Frequently asked questions
          </h2>
          <p className="tv-section-lead">Can&apos;t find what you need? Our team answers every message.</p>
          <Link href="/contact" className="tv-btn tv-btn-secondary">
            Contact us
          </Link>
        </div>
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
