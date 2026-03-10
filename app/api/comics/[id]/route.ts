import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getComicVineIssue, comicVineIssueToComic } from "@/lib/comicvine";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createClient();

    // Try to fetch from Supabase by UUID
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    let comic = null;

    if (isUUID) {
      const { data } = await supabase
        .from("comics")
        .select(`
          *,
          publishers (id, name, slug, type, logo_url)
        `)
        .eq("id", id)
        .single();

      comic = data;
    } else if (id.startsWith("cv-")) {
      // ComicVine ID
      const cvId = parseInt(id.replace("cv-", ""));
      const { data } = await supabase
        .from("comics")
        .select(`
          *,
          publishers (id, name, slug, type, logo_url)
        `)
        .eq("external_id", String(cvId))
        .single();

      comic = data;

      if (!comic) {
        // Fetch directly from ComicVine
        const cvIssue = await getComicVineIssue(cvId);
        if (cvIssue) {
          // Try to persist to DB, but always return data regardless of DB success
          const comicData = comicVineIssueToComic(cvIssue);
          try {
            const { data: inserted } = await supabase
              .from("comics")
              .insert(comicData)
              .select()
              .single();
            comic = inserted;
          } catch {
            // DB not set up yet — return ComicVine data directly
          }

          // Always fall back to raw ComicVine data if DB insert failed/skipped
          if (!comic) {
            comic = {
              id: `cv-${cvIssue.id}`,
              title: cvIssue.name || `${cvIssue.volume?.name} #${cvIssue.issue_number}`,
              issue_number: cvIssue.issue_number,
              series_name: cvIssue.volume?.name || null,
              description: cvIssue.description,
              cover_url: cvIssue.image?.medium_url || cvIssue.image?.small_url || cvIssue.image?.original_url || null,
              publisher_name: cvIssue.volume?.publisher?.name || null,
              genres: [],
              avg_rating: 0,
              total_ratings: 0,
              trending_score: 0,
              release_date: cvIssue.cover_date || null,
              external_id: String(cvIssue.id),
              age_rating: null,
              page_count: null,
              created_at: new Date().toISOString(),
            };
          }
        }
      }
    }

    if (!comic) {
      return NextResponse.json({ error: "Comic not found" }, { status: 404 });
    }

    return NextResponse.json(
      { comic },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (err) {
    console.error("Comic fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch comic" }, { status: 500 });
  }
}
