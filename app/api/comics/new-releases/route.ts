import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNewReleases, comicVineIssueToComic } from "@/lib/comicvine";

const MOCK_NEW_RELEASES = [
  {
    id: "new-1",
    title: "X-Men: From the Ashes #1",
    issue_number: "1",
    series_name: "X-Men: From the Ashes",
    cover_url: null,
    emoji: "⚡",
    publisher_name: "Marvel",
    genres: ["Action", "Superhero"],
    avg_rating: 4.2,
    total_ratings: 340,
    release_date: "2024-06-01",
  },
  {
    id: "new-2",
    title: "Green Lantern #1",
    issue_number: "1",
    series_name: "Green Lantern",
    cover_url: null,
    emoji: "💚",
    publisher_name: "DC",
    genres: ["Sci-Fi", "Action"],
    avg_rating: 3.9,
    total_ratings: 210,
    release_date: "2024-05-15",
  },
  {
    id: "new-3",
    title: "Jujutsu Kaisen Vol. 24",
    issue_number: "24",
    series_name: "Jujutsu Kaisen",
    cover_url: null,
    emoji: "👁️",
    publisher_name: "Manga",
    genres: ["Action", "Horror"],
    avg_rating: 4.7,
    total_ratings: 8900,
    release_date: "2024-04-20",
  },
  {
    id: "new-4",
    title: "Bone Orchard #1",
    issue_number: "1",
    series_name: "Bone Orchard",
    cover_url: null,
    emoji: "💀",
    publisher_name: "Image",
    genres: ["Horror", "Thriller"],
    avg_rating: 4.1,
    total_ratings: 150,
    release_date: "2024-06-10",
  },
  {
    id: "new-5",
    title: "Moliseng #1",
    issue_number: "1",
    series_name: "Moliseng",
    cover_url: null,
    emoji: "🇿🇦",
    publisher_name: "SA Local",
    genres: ["Adventure", "Drama"],
    avg_rating: 4.5,
    total_ratings: 89,
    release_date: "2024-06-05",
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "20");
  const page = parseInt(searchParams.get("page") || "1");
  const offset = (page - 1) * limit;

  try {
    const supabase = await createClient();

    // Check Supabase for recent releases
    const { data } = await supabase
      .from("comics")
      .select(`
        *,
        publishers (id, name, slug, type)
      `)
      .order("release_date", { ascending: false })
      .range(offset, offset + limit - 1);

    if (data && data.length > 0) {
      const results = data.map((comic) => ({
        ...comic,
        publisher_name: (comic.publishers as any)?.name || null,
        badge: "NEW" as const,
      }));

      return NextResponse.json(
        { results, total: data.length },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    }

    // Try ComicVine
    try {
      const cvIssues = await getNewReleases(limit);
      const comicsToInsert = cvIssues.map(comicVineIssueToComic);

      if (comicsToInsert.length > 0) {
        await supabase
          .from("comics")
          .upsert(comicsToInsert, { onConflict: "external_id" });
      }

      const results = cvIssues.map((issue) => ({
        id: `cv-${issue.id}`,
        title: issue.name || `${issue.volume?.name} #${issue.issue_number}`,
        issue_number: issue.issue_number,
        series_name: issue.volume?.name || null,
        cover_url: issue.image?.medium_url || null,
        release_date: issue.cover_date || null,
        avg_rating: 0,
        total_ratings: 0,
        badge: "NEW" as const,
      }));

      return NextResponse.json(
        { results, source: "comicvine" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    } catch (cvError) {
      console.error("ComicVine new releases error:", cvError);
    }

    // Fallback to mock
    const paged = MOCK_NEW_RELEASES.slice(offset, offset + limit);
    return NextResponse.json({ results: paged, total: MOCK_NEW_RELEASES.length, mock: true });
  } catch (err) {
    console.error("New releases error:", err);
    const paged = MOCK_NEW_RELEASES.slice(offset, offset + limit);
    return NextResponse.json({ results: paged, total: MOCK_NEW_RELEASES.length, mock: true });
  }
}
