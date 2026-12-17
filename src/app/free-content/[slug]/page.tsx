import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Checklist } from "@/components/checklist";
import { PageHeader } from "@/components/page-header";
import { checklists, getChecklist } from "@/content/resources";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => checklists.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const list = getChecklist((await params).slug);
  if (!list) return { title: "Page not found" };
  return { title: list.title, description: list.summary, alternates: { canonical: `/free-content/${list.slug}` } };
}

export default async function ChecklistPage({ params }: Props) {
  const list = getChecklist((await params).slug);
  if (!list) notFound();
  return (
    <div className="pb-24">
      <PageHeader title={list.title}>{list.summary}</PageHeader>
      <div className="wrap">
        <div className="max-w-4xl">
          <Checklist list={list} />
          <Link href="/free-content" className="link no-print">
            All free content
          </Link>
        </div>
      </div>
    </div>
  );
}
