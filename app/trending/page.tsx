"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ComicCard from "@/components/ComicCard";
import PublisherBadge from "@/components/PublisherBadge";
import StarRating from "@/components/StarRating";

const ALL_TRENDING = [
  { id: "t1", title: "The Amazing Spider-Man #1", emoji: "🕷️", publisher_name: "Marvel", genres: ["Action", "Superhero"], avg_rating: 4.8, total_ratings: 2140, cover_url: null, badge: "HOT" as const, rank: 1 },
  { id: "t2", title: "Batman: The Long Halloween", emoji: "🦇", publisher_name: "DC", genres: ["Mystery", "Noir"], avg_rating: 4.9, total_ratings: 3800, cover_url: null, badge: "HOT" as const, rank: 2 },
  { id: "t3", title: "One Piece Vol. 100", emoji: "⚡", publisher_name: "Manga", genres: ["Adventure", "Action"], avg_rating: 5.0, total_ratings: 12000, cover_url: null, badge: "HOT" as const, rank: 3 },
  { id: "t4", title: "Kwezi #1", emoji: "🇿🇦", publisher_name: "SA Local", genres: ["Superhero", "Adventure"], avg_rating: 4.7, total_ratings: 890, cover_url: null, badge: "NEW" as const, rank: 4 },
  { id: "t5", title: "Saga #1", emoji: "🩸", publisher_name: "Image", genres: ["Sci-Fi", "Fantasy"], avg_rating: 4.6, total_ratings: 5600, cover_url: null, badge: null, rank: 5 },
  { id: "t6", title: "Daredevil #8", emoji: "👁️", publisher_name: "Marvel", genres: ["Action", "Crime"], avg_rating: 4.5, total_ratings: 1200, cover_url: null, badge: null, rank: 6 },
  { id: "t7", title: "Attack on Titan Vol. 34", emoji: "👹", publisher_name: "Manga", genres: ["Action", "Drama"], avg_rating: 4.9, total_ratings: 8900, cover_url: null, badge: null, rank: 7 },
  { id: "t8", title: "Superman: House of El", emoji: "🔵", publisher_name: "DC", genres: ["Superhero"], avg_rating: 4.1, total_ratings: 670, cover_url: null, badge: "NEW" as const, rank: 8 },
  { id: "t9", title: "Moliseng #1", emoji: "🇿🇦", publisher_name: "SA Local", genres: ["Adventure", "Drama"], avg_rating: 4.5, total_ratings: 89, cover_url: null, badge: "NEW" as const, rank: 9 },
  { id: "t10", title: "Bone Orchard #2", emoji: "💀", publisher_name: "Image", genres: ["Horror", "Thriller"], avg_rating: 4.2, total_ratings: 150, cover_url: null, badge: null, rank: 10 },
  { id: "t11", title: "My Hero Academia Vol. 38", emoji: "💪", publisher_name: "Manga", genres: ["Action", "Superhero"], avg_rating: 4.6, total_ratings: 4500, cover_url: null, badge: null, rank: 11 },
  { id: "t12", title: "Green Lantern #5", emoji: "💚", publisher_name: "DC", genres: ["Sci-Fi", "Action"], avg_rating: 3.9, total_ratings: 320, cover_url: null, badge: null, rank: 12 },
  { id: "t13", title: "Chainsaw Man Vol.14", emoji: "🔪", publisher_name: "Manga", genres: ["Action", "Horror"], avg_rating: 4.8, total_ratings: 7200, cover_url: null, badge: null, rank: 13 },
  { id: "t14", title: "X-Men: From the Ashes #1", emoji: "⚡", publisher_name: "Marvel", genres: ["Action"], avg_rating: 4.2, total_ratings: 340, cover_url: null, badge: "NEW" as const, rank: 14 },
  { id: "t15", title: "Supa Strikas Vol. 12", emoji: "⚽", publisher_name: "SA Local", genres: ["Sports", "Adventure"], avg_rating: 4.3, total_ratings: 210, cover_url: null, badge: null, rank: 15 },
];

const PUBLISHER_FILTERS = [
  { id: "all", label: "All Publishers" },
  { id: "marvel", label: "Marvel" },
  { id: "dc", label: "DC" },
  { id: "manga", label: "Manga" },
  { id: "sa-local", label: "SA Local 🇿🇦" },
  { id: "image", label: "Image" },
];

const TIME_FILTERS = [
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

type ViewMode = "grid" | "list";

export default function TrendingPage() {
  const [publisherFilter, setPublisherFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("week");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [comics, setComics] = useState(ALL_TRENDING);

  useEffect(() => {
    let filtered = [...ALL_TRENDING];
    if (publisherFilter !== "all") {
      filtered = filtered.filter((c) => {
        const pub = c.publisher_name.toLowerCase();
        if (publisherFilter === "marvel") return pub === "marvel";
        if (publisherFilter === "dc") return pub === "dc";
        if (publisherFilter === "manga") return pub === "manga";
        if (publisherFilter === "sa-local") return pub === "sa local";
        if (publisherFilter === "image") return pub === "image";
        return true;
      });
    }
    setComics(filtered.map((c, i) => ({ ...c, rank: i + 1 })));
  }, [publisherFilter, timeFilter]);

  return (
    <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero header */}
      <div
        style={{
          backgroundColor: "#0a0a0a",
          borderBottom: "4px solid #e8170f",
          padding: "48px 20px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Halftone bg */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
            pointerEvents: "none",
          }}
        />

        <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "0.85rem",
              letterSpacing: "0.3em",
              color: "#e8170f",
              marginBottom: 4,
            }}
          >
            🔥 PANELPASS
          </div>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(3rem, 8vw, 6rem)",
              letterSpacing: "0.05em",
              color: "white",
              margin: 0,
              lineHeight: 0.9,
            }}
          >
            <span style={{ WebkitTextStroke: "3px white", color: "transparent" }}>TRENDING</span>
            <br />
            <span style={{ color: "#ffd600" }}>COMICS</span>
          </h1>
        </div>
      </div>

      {/* Controls */}
      <div
        style={{
          backgroundColor: "white",
          borderBottom: "3px solid #0a0a0a",
          position: "sticky",
          top: 64,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          {/* Publisher filter */}
          <div style={{ display: "flex", gap: 0, overflowX: "auto" }}>
            {PUBLISHER_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setPublisherFilter(f.id)}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.85rem",
                  letterSpacing: "0.08em",
                  padding: "12px 16px",
                  border: "none",
                  borderBottom: publisherFilter === f.id ? "4px solid #e8170f" : "4px solid transparent",
                  backgroundColor: "transparent",
                  color: publisherFilter === f.id ? "#e8170f" : "#0a0a0a",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {/* Time filter */}
            <div style={{ display: "flex", border: "2px solid #0a0a0a", overflow: "hidden" }}>
              {TIME_FILTERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTimeFilter(t.id)}
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.8rem",
                    letterSpacing: "0.08em",
                    padding: "8px 14px",
                    border: "none",
                    borderRight: "1px solid #0a0a0a",
                    backgroundColor: timeFilter === t.id ? "#0a0a0a" : "white",
                    color: timeFilter === t.id ? "#ffd600" : "#0a0a0a",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* View toggle */}
            <div style={{ display: "flex", border: "2px solid #0a0a0a", overflow: "hidden" }}>
              <button
                onClick={() => setViewMode("grid")}
                style={{
                  padding: "7px 12px",
                  border: "none",
                  borderRight: "1px solid #0a0a0a",
                  backgroundColor: viewMode === "grid" ? "#0a0a0a" : "white",
                  color: viewMode === "grid" ? "#ffd600" : "#0a0a0a",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                }}
                title="Grid view"
              >
                ▦
              </button>
              <button
                onClick={() => setViewMode("list")}
                style={{
                  padding: "7px 12px",
                  border: "none",
                  backgroundColor: viewMode === "list" ? "#0a0a0a" : "white",
                  color: viewMode === "list" ? "#ffd600" : "#0a0a0a",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                }}
                title="List view"
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "40px 20px" }}>
        {comics.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "#555" }}>
            NO RESULTS FOR THIS FILTER
          </div>
        ) : viewMode === "grid" ? (
          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 24 }}
            className="trending-comics-grid"
          >
            {comics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} size="lg" showRank />
            ))}
          </div>
        ) : (
          /* List view */
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {comics.map((comic, index) => (
              <Link
                key={comic.id}
                href={`/comic/${comic.id}`}
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                    padding: "20px",
                    backgroundColor: "white",
                    borderBottom: "2px solid #0a0a0a",
                    borderLeft: "5px solid transparent",
                    transition: "background 0.1s, border-left-color 0.1s",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = "#f5f0e8";
                    (e.currentTarget as HTMLDivElement).style.borderLeftColor = "#e8170f";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = "white";
                    (e.currentTarget as HTMLDivElement).style.borderLeftColor = "transparent";
                  }}
                >
                  {/* Rank */}
                  <div
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "2.5rem",
                      lineHeight: 1,
                      color: index < 3 ? "#e8170f" : "#ccc",
                      WebkitTextStroke: index < 3 ? "1px #e8170f" : "1px #ccc",
                      minWidth: 52,
                      textAlign: "center",
                    }}
                  >
                    {comic.rank}
                  </div>

                  {/* Cover mini */}
                  <div
                    style={{
                      width: 48,
                      height: 68,
                      border: "2px solid #0a0a0a",
                      backgroundColor: "#1a1a2e",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.5rem",
                      flexShrink: 0,
                    }}
                  >
                    {comic.emoji}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "1.2rem",
                          letterSpacing: "0.05em",
                          color: "#0a0a0a",
                        }}
                      >
                        {comic.title}
                      </span>
                      {comic.badge && (
                        <span
                          style={{
                            backgroundColor: comic.badge === "HOT" ? "#e8170f" : "#ffd600",
                            color: comic.badge === "HOT" ? "white" : "#0a0a0a",
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "0.65rem",
                            padding: "2px 6px",
                            border: "1.5px solid #0a0a0a",
                            letterSpacing: "0.1em",
                          }}
                        >
                          {comic.badge === "HOT" ? "🔥 HOT" : "✨ NEW"}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <PublisherBadge publisher={comic.publisher_name} size="sm" />
                      {comic.genres[0] && (
                        <span
                          style={{
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: "0.75rem",
                            color: "#666",
                            fontWeight: 600,
                          }}
                        >
                          {comic.genres[0]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, flexShrink: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <StarRating value={comic.avg_rating} readOnly size="sm" />
                      <span
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "1.2rem",
                          color: "#0a0a0a",
                        }}
                      >
                        {comic.avg_rating.toFixed(1)}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: "0.75rem",
                        color: "#888",
                      }}
                    >
                      {comic.total_ratings.toLocaleString()} ratings
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .trending-comics-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}
