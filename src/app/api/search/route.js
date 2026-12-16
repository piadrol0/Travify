import { getSearchSuggestions } from "@/lib/data/public";

/** Header search suggestions: GET /api/search?q=nor */
export async function GET(request) {
  const q = new URL(request.url).searchParams.get("q") || "";
  try {
    const data = await getSearchSuggestions(q);
    return Response.json(data, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch (error) {
    console.error("[api/search]", error);
    return Response.json({ error: "Search is temporarily unavailable." }, { status: 503 });
  }
}
