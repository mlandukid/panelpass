import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchComicVine, comicVineIssueToComic } from "@/lib/comicvine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";

  if (!query || query.length < 2) {
    return NextResponse.json(
      { results: [], error: "Query too short" },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();

    // First check Supabase cache
    const { data: cachedResults } = await supabase
      .from("comics")
      .select(`
        id, title, issue_number, series_name, cover_url, avg_rating, external_id,
        publishers (name)
      `)
      .or(`title.ilike.%${query}%, series_name.ilike.%${query}%`)
      .limit(10);

    if (cachedResults && cachedResults.length > 0) {
      const results = cachedResults.map((c) => ({
        ...c,
        publisher_name: (c.publishers as any)?.name || null,
      }));

      return NextResponse.json(
        { results, source: "cache" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    }

    // Hit ComicVine API (server-side only — no CORS issues)
    const cvIssues = await searchComicVine(query);

    // Upsert to Supabase
    if (cvIssues.length > 0) {
      const comicsToInsert = cvIssues.map(comicVineIssueToComic);

      await supabase
        .from("comics")
        .upsert(comicsToInsert, { onConflict: "external_id" });
    }

    // Fetch the upserted records from DB
    const { data: freshResults } = await supabase
      .from("comics")
      .select(`
        id, title, issue_number, series_name, cover_url, avg_rating, external_id,
        publishers (name)
      `)
      .or(`title.ilike.%${query}%, series_name.ilike.%${query}%`)
      .limit(10);

    // If still nothing (upsert may not have returned), use ComicVine data directly
    const results =
      freshResults && freshResults.length > 0
        ? freshResults.map((c) => ({
            ...c,
            publisher_name: (c.publishers as any)?.name || null,
          }))
        : cvIssues.map((issue) => ({
            id: `cv-${issue.id}`,
            title: issue.name || `${issue.volume?.name} #${issue.issue_number}`,
            issue_number: issue.issue_number,
            series_name: issue.volume?.name || null,
            cover_url: issue.image?.medium_url || null,
            avg_rating: 0,
            publisher_name: null,
          }));

    return NextResponse.json(
      { results, source: "comicvine" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    console.error("Search error:", err);
    return NextResponse.json(
      { results: [], error: "Search failed" },
      { status: 500 }
    );
  }
}
