import type { Metadata } from "next";
import Link from "next/link";
import { PiDownloadSimple, PiListChecks } from "react-icons/pi";
import { PageHeader } from "@/components/page-header";
import { checklists } from "@/content/resources";
import { plural } from "@/lib/format";

export const metadata: Metadata = {
  title: "Free content",
  description: "A packing checklist, a before-you-go checklist and a trip budget spreadsheet. Free, with no sign-up.",
  alternates: { canonical: "/free-content" },
};

const card = "group relative flex flex-col rounded-2xl bg-foam p-7";
const title = "decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline";

export default function FreeContentPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Free content">Checklists and a budget you can use for any trip. No sign-up needed.</PageHeader>
      <ul className="wrap grid gap-6 md:grid-cols-3">
        {checklists.map((list) => (
          <li key={list.slug} className={card}>
            <PiListChecks aria-hidden="true" className="text-4xl text-lagoon" />
            <h2 className="mt-4 text-2xl">
              <Link href={`/free-content/${list.slug}`} className={title}>
                {list.title}
              </Link>
            </h2>
            <p className="mt-2">{list.summary}</p>
            <p className="mt-4 text-sm text-ink-soft">
              {plural(
                list.groups.reduce((sum, group) => sum + group.items.length, 0),
                "item",
              )}
            </p>
          </li>
        ))}
        <li className={card}>
          <PiDownloadSimple aria-hidden="true" className="text-4xl text-lagoon" />
          <h2 className="mt-4 text-2xl">
            <a href="/downloads/trip-budget.csv" download className={title}>
              Trip budget spreadsheet
            </a>
          </h2>
          <p className="mt-2">
            Planned and actual costs side by side, with totals that update on their own. Opens in Excel, Numbers and
            Google Sheets.
          </p>
          <p className="mt-4 text-sm text-ink-soft">CSV download</p>
        </li>
      </ul>
      <p className="wrap mt-10">
        Looking for step-by-step help? Try the{" "}
        <Link href="/tutorials" className="link">
          tutorials
        </Link>{" "}
        or the{" "}
        <Link href="/glossary" className="link">
          glossary
        </Link>
        .
      </p>
    </div>
  );
}
