import { NextResponse, type NextRequest } from "next/server";
import { destinations } from "@/content/destinations";
import { posts } from "@/content/posts";
import { products } from "@/content/products";
import { checklists } from "@/content/resources";
import { stays } from "@/content/stays";
import { tutorials } from "@/content/tutorials";

const slugs = (items: { slug: string }[]) => new Set(items.map((item) => item.slug));

const known: Record<string, Set<string>> = {
  destinations: slugs(destinations),
  stays: slugs(stays),
  book: slugs([...destinations, ...stays]),
  blog: slugs(posts),
  shop: slugs(products),
  tutorials: slugs(tutorials),
  "free-content": slugs(checklists),
};

/**
 * Pages start streaming before they know whether an item exists, so on their
 * own they would answer 200 for a made-up address. This gives a real 404.
 */
export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (known[section] && !known[section].has(slug)) {
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }
}

export const config = {
  matcher: ["/(destinations|stays|book|blog|shop|tutorials|free-content)/:slug"],
};
