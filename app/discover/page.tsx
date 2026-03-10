import Navbar from "@/components/Navbar";
import DiscoverClient from "@/components/DiscoverClient";
import { getNewReleases } from "@/lib/comicvine";

// Revalidate every 5 minutes — data is cached, no loading spinner on first visit
export const revalidate = 300;

export default async function DiscoverPage() {
  let initialComics: {
    id: string;
    title: string;
    cover_url: string | null;
    publisher_name: string | null;
    genres: string[];
    avg_rating: number;
    badge: "HOT" | "NEW" | null;
  }[] = [];

  try {
    const releases = await getNewReleases(20);
    initialComics = releases.map((issue, i) => ({
      id: `cv-${issue.id}`,
      title: issue.name || `${issue.volume?.name} #${issue.issue_number}` || "Unknown",
      // Use small_url for faster load — plenty for a card thumbnail
      cover_url: issue.image?.small_url || issue.image?.medium_url || null,
      publisher_name: issue.volume?.publisher?.name || null,
      genres: [],
      avg_rating: 0,
      badge: i < 3 ? ("HOT" as const) : null,
    }));
  } catch {
    // client will show empty state and can re-fetch
  }

  return (
    <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
      <Navbar />
      <DiscoverClient initialComics={initialComics} />
    </div>
  );
}
