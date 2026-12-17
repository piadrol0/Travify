import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/content/posts";
import { formatDate } from "@/lib/dates";

export function PostCard({
  post,
  large = false,
  heading: Heading = "h3",
  eager = false,
}: {
  post: Post;
  large?: boolean;
  heading?: "h2" | "h3";
  /** Load straight away, for a card at the top of the page. */
  eager?: boolean;
}) {
  return (
    <article className={`group relative ${large ? "" : "grid grid-cols-[7.5rem_1fr] gap-5 sm:grid-cols-[12rem_1fr]"}`}>
      <div className={`overflow-hidden rounded-xl bg-shallows ${large ? "aspect-3/2" : "aspect-square sm:aspect-4/3"}`}>
        <Image
          src={post.image}
          alt={post.alt}
          sizes={large ? "(min-width: 1024px) 38rem, 92vw" : "12rem"}
          quality={60}
          loading={eager ? "eager" : "lazy"}
          className="size-full object-cover"
        />
      </div>
      <div className={large ? "mt-5" : ""}>
        <p className="text-sm text-ink-soft">
          <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.minutes} min read
        </p>
        <Heading className={`mt-1 leading-tight ${large ? "text-3xl" : "text-xl sm:text-2xl"}`}>
          <Link
            href={`/blog/${post.slug}`}
            className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {post.title}
          </Link>
        </Heading>
        <p className={`mt-2 text-ink-soft ${large ? "" : "max-sm:hidden"}`}>{post.summary}</p>
      </div>
    </article>
  );
}
