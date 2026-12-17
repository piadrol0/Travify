import type { Metadata } from "next";
import { GlossaryList } from "@/components/glossary-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Travel words in plain language, from anchorage and codeshare to warung.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Glossary">Travel words in plain language.</PageHeader>
      <div className="wrap">
        <GlossaryList />
      </div>
    </div>
  );
}
