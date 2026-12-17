import type { Metadata } from "next";
import { Newsletter } from "@/components/newsletter";
import { PageHeader } from "@/components/page-header";
import { PostCard } from "@/components/post-card";
import { postsByDate } from "@/content/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Travel advice from Travify: solo trips, packing, wildlife and the best time to go.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const [latest, ...older] = postsByDate;
  return (
    <>
      <PageHeader title="Blog">Advice for before you go, and a few reasons to go at all.</PageHeader>
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-14">
        <PostCard post={latest} large heading="h2" eager />
        <div className="space-y-8">
          {older.map((post) => (
            <PostCard key={post.slug} post={post} heading="h2" />
          ))}
        </div>
      </div>
      <Newsletter />
    </>
  );
}
