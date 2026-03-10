import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNewReleases } from "@/lib/comicvine";

const MOCK_TRENDING = [
  {
    id: "mock-1",
    title: "The Amazing Spider-Man #1",
    issue_number: "1",
    series_name: "The Amazing Spider-Man",
    cover_url: null,
    emoji: "🕷️",
    publisher_name: "Marvel",
    genres: ["Action", "Superhero"],
    avg_rating: 4.8,
    total_ratings: 2140,
    trending_score: 98,
    release_date: "2024-01-15",
    external_id: "mock-spiderman-1",
    badge: "HOT",
    rank: 1,
  },
  {
    id: "mock-2",
    title: "Batman: The Long Halloween",
    issue_number: "1",
    series_name: "Batman: The Long Halloween",
    cover_url: null,
    emoji: "🦇",
    publisher_name: "DC",
    genres: ["Mystery", "Noir"],
    avg_rating: 4.9,
    total_ratings: 3800,
    trending_score: 95,
    release_date: "2024-02-01",
    external_id: "mock-batman-longhallo",
    badge: "HOT",
    rank: 2,
  },
  {
    id: "mock-3",
    title: "One Piece Vol. 100",
    issue_number: "100",
    series_name: "One Piece",
    cover_url: null,
    emoji: "⚡",
    publisher_name: "Manga",
    genres: ["Adventure", "Action"],
    avg_rating: 5.0,
    total_ratings: 12000,
    trending_score: 92,
    release_date: "2024-01-20",
    external_id: "mock-onepiece-100",
    badge: "HOT",
    rank: 3,
  },
  {
    id: "mock-4",
    title: "Kwezi #1",
    issue_number: "1",
    series_name: "Kwezi",
    cover_url: null,
    emoji: "🇿🇦",
    publisher_name: "SA Local",
    genres: ["Superhero", "Adventure"],
    avg_rating: 4.7,
    total_ratings: 890,
    trending_score: 88,
    release_date: "2024-03-01",
    external_id: "mock-kwezi-1",
    badge: "NEW",
    rank: 4,
  },
  {
    id: "mock-5",
    title: "Saga #1",
    issue_number: "1",
    series_name: "Saga",
    cover_url: null,
    emoji: "🩸",
    publisher_name: "Image",
    genres: ["Sci-Fi", "Fantasy"],
    avg_rating: 4.6,
    total_ratings: 5600,
    trending_score: 85,
    release_date: "2024-02-14",
    external_id: "mock-saga-1",
    badge: null,
    rank: 5,
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "10");
  const page = parseInt(searchParams.get("page") || "1");
  const offset = (page - 1) * limit;

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("comics")
      .select(`
        *,
        publishers (id, name, slug, type)
      `)
      .order("trending_score", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data || data.length === 0) {
      // Try fetching live covers from ComicVine
      try {
        const cvIssues = await getNewReleases(limit);
        const results = cvIssues.map((issue, index) => ({
          id: `cv-${issue.id}`,
          title: issue.name || `${issue.volume?.name} #${issue.issue_number}` || "Unknown",
          issue_number: issue.issue_number,
          series_name: issue.volume?.name || null,
          cover_url: issue.image?.medium_url || issue.image?.original_url || null,
          publisher_name: issue.volume?.publisher?.name || null,
          genres: [],
          avg_rating: 0,
          total_ratings: 0,
          trending_score: cvIssues.length - index,
          release_date: issue.cover_date || null,
          external_id: String(issue.id),
          badge: (offset + index < 3 ? "HOT" : offset + index < 5 ? "NEW" : null) as "HOT" | "NEW" | null,
          rank: offset + index + 1,
        }));
        return NextResponse.json(
          { results, total: results.length, source: "comicvine" },
          { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
        );
      } catch {
        // Fall back to static mock if ComicVine also fails
        const paged = MOCK_TRENDING.slice(offset, offset + limit);
        return NextResponse.json(
          { results: paged, total: MOCK_TRENDING.length, mock: true },
          { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
        );
      }
    }

    const results = data.map((comic, index) => ({
      ...comic,
      publisher_name: (comic.publishers as any)?.name || null,
      rank: offset + index + 1,
      badge: offset + index < 3 ? "HOT" : offset + index < 5 ? "NEW" : null,
    }));

    return NextResponse.json(
      { results, total: data.length },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    console.error("Trending fetch error:", err);
    const paged = MOCK_TRENDING.slice(offset, offset + limit);
    return NextResponse.json({ results: paged, total: MOCK_TRENDING.length, mock: true });
  }
}
