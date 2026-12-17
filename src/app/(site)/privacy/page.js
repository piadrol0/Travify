import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import styles from "@/components/content/Content.module.css";
import { getSiteSettings } from "@/lib/data/public";

export const metadata = {
  title: "Privacy",
  description: "What Travify stores about you, why, how long we keep it and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  const email = settings?.contactEmail;

  return (
    <>
      <PageHero
        title="Privacy"
        subtitle="What we store about you, why we need it, and how to have it removed."
        crumbs={[{ href: "/", label: "Home" }, { label: "Privacy" }]}
      />
      <div className={`tv-container ${styles.wrap} ${styles.narrow}`}>
        <p className={styles.updated}>Last updated 17 December 2026</p>
        <div className={styles.policy}>
          <section aria-labelledby="store">
            <h2 id="store">What we store</h2>
            <ul>
              <li>Your account: your name, your email address and a scrambled version of your password that nobody at Travify can read.</li>
              <li>Bookings: the trip or stay, your dates, the number of guests, your contact details and any message you add.</li>
              <li>Shop orders: the items, your name, email, phone number if you give one, your delivery address and any note.</li>
              <li>Messages from the contact page: what you write and the email address we should reply to.</li>
              <li>Newsletter: your email address, if you subscribe.</li>
              <li>Notifications we send you in the site, such as a booking or order update.</li>
            </ul>
          </section>

          <section aria-labelledby="cookies">
            <h2 id="cookies">Cookies</h2>
            <p>We use three cookies, all needed for the site to work. None of them are for advertising or tracking.</p>
            <ul>
              <li>A sign-in cookie keeps you signed in for up to seven days.</li>
              <li>A cart cookie remembers what is in your shop cart for 30 days.</li>
              <li>An orders cookie lets this browser open the orders you placed without an account, for 90 days.</li>
            </ul>
            <p>Ticks on the free checklists are saved in your own browser and never sent to us.</p>
          </section>

          <section aria-labelledby="ip">
            <h2 id="ip">Your network address</h2>
            <p>
              When you sign in or send a form, we use your IP address to stop automated abuse, such as someone trying thousands of passwords. Sign-ins also record which
              browser you used. Both are deleted automatically once the sign-in or the limit has expired.
            </p>
          </section>

          <section aria-labelledby="who">
            <h2 id="who">Who sees it</h2>
            <p>
              Only the people at Travify who handle your booking, order or message. Our admin tools keep a record of who changed what, so we can answer questions
              later. We don&apos;t sell your details. To run a trip or deliver an order we pass on only what is needed, such as your name, dates or address.
            </p>
          </section>

          <section aria-labelledby="pay">
            <h2 id="pay">Payments</h2>
            <p>The website never asks for card or bank details. We confirm the price of every booking and order by email before anything is paid.</p>
          </section>

          <section aria-labelledby="remove">
            <h2 id="remove">Seeing or removing your data</h2>
            <p>
              You can see your bookings, orders and notifications in <Link href="/account">My account</Link>, and change your name or password there. To get a copy of
              everything we hold, to change your email address, or to have your account, a booking, an order, a message or a newsletter address removed,{" "}
              <Link href="/contact">send us a message</Link>
              {email ? (
                <>
                  {" "}
                  or write to <a href={`mailto:${email}`}>{email}</a>
                </>
              ) : null}
              . We reply within one working day.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
