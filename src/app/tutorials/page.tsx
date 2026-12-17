import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { tutorials } from "@/content/tutorials";

export const metadata: Metadata = {
  title: "Tutorials",
  description: "Short step-by-step guides: book a trip, plan your first solo journey and take better beach photos.",
  alternates: { canonical: "/tutorials" },
};

export default function TutorialsPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Tutorials">Short guides you can finish over a coffee.</PageHeader>
      <div className="wrap">
        <ul className="divide-y divide-line border-y border-line">
          {tutorials.map((tutorial) => (
            <li
              key={tutorial.slug}
              className="group relative grid gap-2 py-8 md:grid-cols-[1.4fr_2fr_auto] md:items-baseline md:gap-10"
            >
              <h2 className="text-3xl leading-tight">
                <Link
                  href={`/tutorials/${tutorial.slug}`}
                  className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {tutorial.title}
                </Link>
              </h2>
              <p className="max-w-[55ch]">{tutorial.summary}</p>
              <p className="text-ink-soft">
                {tutorial.steps.length} steps, {tutorial.minutes} min
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
