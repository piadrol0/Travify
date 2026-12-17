import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, SelectField, TextArea, TextField } from "@/components/action-form";
import { PageHeader } from "@/components/page-header";
import { site, socials } from "@/content/site";
import { topics } from "@/lib/topics";
import { sendMessage } from "@/server/actions/messages";
import { getUser } from "@/server/auth";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Travify about a trip, a booking, a shop order or your account.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ topic?: string | string[] }> };

function Form({ topic, name, email }: { topic: string; name?: string; email?: string }) {
  return (
    <ActionForm action={sendMessage} submitLabel="Send message" pendingLabel="Sending…" hideWhenDone>
      <SelectField label="What is it about?" name="topic" defaultValue={topic}>
        {Object.entries(topics).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextField label="Full name" name="name" autoComplete="name" defaultValue={name} required />
      <TextField label="Email" name="email" type="email" autoComplete="email" defaultValue={email} required />
      <TextArea label="Message" name="body" rows={6} hint="For a booking or order, include its reference." required />
    </ActionForm>
  );
}

async function LiveForm({ searchParams }: Props) {
  const [{ topic }, user] = await Promise.all([searchParams, getUser()]);
  return (
    <Form topic={typeof topic === "string" && topic in topics ? topic : "trip"} name={user?.name} email={user?.email} />
  );
}

export default function ContactPage({ searchParams }: Props) {
  const accounts = socials.filter((social) => social.href);
  return (
    <div className="pb-24">
      <PageHeader title="Contact us">Planning something, or need help with a booking? Send us a message.</PageHeader>
      <div className="wrap grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="max-w-xl">
          <Suspense
            fallback={
              <p role="status" className="min-h-[42rem] text-ink-soft">
                Loading the form…
              </p>
            }
          >
            <LiveForm searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl">Other ways to reach us</h2>
            <address className="mt-3 not-italic leading-loose">
              <a href={`mailto:${site.email}`} className="link">
                {site.email}
              </a>
              <br />
              <a href={site.phoneHref} className="link">
                {site.phone}
              </a>
              <br />
              {site.location}
            </address>
          </section>
          <section>
            <h2 className="text-2xl">Already booked?</h2>
            <p className="mt-2">
              <Link href="/bookings" className="link">
                Find your booking
              </Link>{" "}
              to see its status or cancel it.
            </p>
          </section>
          <section id="social">
            <h2 className="text-2xl">Social media</h2>
            {accounts.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {accounts.map((social) => (
                  <li key={social.name}>
                    <a href={social.href!} className="link" rel="noopener">
                      {social.name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 max-w-[45ch]">
                Our {new Intl.ListFormat("en").format(socials.map((social) => social.name))} pages aren&apos;t open yet.
                Until then, email is the best way to reach us.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
