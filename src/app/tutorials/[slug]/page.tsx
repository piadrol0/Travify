import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Steps } from "@/components/steps";
import { getTutorial, tutorials } from "@/content/tutorials";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => tutorials.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tutorial = getTutorial((await params).slug);
  if (!tutorial) return { title: "Page not found" };
  return {
    title: tutorial.title,
    description: tutorial.summary,
    alternates: { canonical: `/tutorials/${tutorial.slug}` },
  };
}

export default async function TutorialPage({ params }: Props) {
  const tutorial = getTutorial((await params).slug);
  if (!tutorial) notFound();
  return (
    <div className="pb-24">
      <PageHeader title={tutorial.title}>{tutorial.summary}</PageHeader>
      <div className="wrap">
        <Steps steps={tutorial.steps} />
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href={tutorial.next.href} className="btn btn-primary">
            {tutorial.next.label}
          </Link>
          <Link href="/tutorials" className="btn btn-quiet">
            All tutorials
          </Link>
        </div>
      </div>
    </div>
  );
}
