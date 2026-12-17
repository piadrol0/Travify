import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { getPost, posts, postsByDate } from "@/content/posts";
import { formatDate } from "@/lib/dates";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return { title: "Page not found" };
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", publishedTime: post.date, images: [post.image.src] },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const more = postsByDate.filter((other) => other.slug !== post.slug).slice(0, 2);
  return (
    <div className="pb-24">
      <article className="mx-auto max-w-3xl px-5 pt-8 sm:px-8">
        <Link href="/blog" className="link">
          All articles
        </Link>
        <h1 className="mt-6 text-title">{post.title}</h1>
        <p className="mt-5 text-xl text-ink-soft">{post.summary}</p>
        <p className="mt-4 text-ink-soft">
          <span className="mr-3 inline-block rounded-full bg-shallows px-3 py-1 text-sm font-semibold text-ink">
            {post.category}
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.minutes} min read
        </p>
        <Image
          src={post.image}
          alt={post.alt}
          preload
          fetchPriority="high"
          sizes="(min-width: 768px) 44rem, 92vw"
          quality={75}
          className="mt-8 aspect-3/2 w-full rounded-2xl object-cover"
        />
        <div className="mt-10 max-w-[65ch] text-lg">
          {post.sections.map((section, index) => (
            <section key={index} className="mt-8 first:mt-0">
              {section.heading && <h2 className="mb-2 text-3xl">{section.heading}</h2>}
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list && (
                <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-lagoon">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
      <section className="wrap mt-20">
        <h2 className="text-heading">Keep reading</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          {more.map((other) => (
            <PostCard key={other.slug} post={other} />
          ))}
        </div>
      </section>
    </div>
  );
}
