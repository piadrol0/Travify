// Follows every link on the running site and reports anything broken.
// Usage: npm run check:links -- http://localhost:3000
const base = new URL(process.argv[2] ?? "http://localhost:3000");

const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const pages = new Map();
const assets = new Map();
const anchors = [];
const problems = [];
const queue = [
  ["/", "(start)"],
  ["/sitemap.xml", "(start)"],
  ["/robots.txt", "(start)"],
  ["/admin", "(start)"],
];

async function visit(path, from) {
  if (pages.has(path)) return;
  pages.set(path, null);
  const response = await fetch(new URL(path, base));
  const type = response.headers.get("content-type") ?? "";
  const body = await response.text();
  if (response.status !== 200) problems.push(`${response.status} ${path} (linked from ${from})`);
  if (type.includes("xml")) {
    for (const [, url] of body.matchAll(/<loc>([^<]+)<\/loc>/g)) queue.push([new URL(url).pathname, path]);
  }
  if (!type.includes("html")) return;

  // Ignore scripts, which repeat the same markup as data.
  const html = body.replace(/<script[\s\S]*?<\/script>/g, "");
  pages.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));

  for (const [tag] of html.matchAll(/<a\b[^>]*>/g)) {
    const href = tag.match(/\shref="([^"]*)"/)?.[1];
    if (!href || href === "#") {
      problems.push(`Link without a destination on ${path}: ${tag.slice(0, 120)}`);
      continue;
    }
    const url = new URL(decode(href), new URL(path, base));
    if (url.origin !== base.origin) continue;
    queue.push([url.pathname + url.search, path]);
    if (url.hash) anchors.push([url.pathname + url.search, url.hash.slice(1), path]);
  }
  for (const [, src] of html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)) assets.set(decode(src), path);
}

while (queue.length) await Promise.all(queue.splice(0, 8).map(([path, from]) => visit(path, from)));

for (const [src, from] of assets) {
  const response = await fetch(new URL(src, base));
  await response.arrayBuffer();
  if (response.status !== 200) problems.push(`${response.status} image ${src} (on ${from})`);
}
for (const [path, id, from] of anchors) {
  if (pages.get(path) && !pages.get(path).has(id)) problems.push(`No #${id} on ${path} (linked from ${from})`);
}
for (const path of [
  "/nope",
  "/destinations/nope",
  "/stays/nope",
  "/book/nope",
  "/blog/nope",
  "/shop/nope",
  "/tutorials/nope",
  "/free-content/nope",
]) {
  const { status } = await fetch(new URL(path, base));
  if (status !== 404) problems.push(`${path} doesn't exist but returned ${status} instead of 404`);
}

console.log(`Checked ${pages.size} pages, ${assets.size} images and ${anchors.length} anchors.`);
if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
console.log("No broken links.");
