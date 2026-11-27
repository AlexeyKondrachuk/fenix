import { findSearchResults } from "../../../../lib/search-results";
import { searchQueryLimit, searchWords } from "../../../../lib/site-search";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > searchQueryLimit) return Response.json([]);

  const results = await findSearchResults(searchWords(query));
  return Response.json(results.slice(0, 5), { headers: { "Cache-Control": "no-store" } });
}
