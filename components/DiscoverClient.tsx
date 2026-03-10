"use client";

import { useState, useCallback } from "react";
import ComicCard from "./ComicCard";
import SearchBar from "./SearchBar";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "marvel", label: "Marvel" },
  { id: "dc", label: "DC" },
  { id: "manga", label: "Manga" },
  { id: "indie", label: "Indie" },
  { id: "sa-local", label: "SA Local 🇿🇦" },
  { id: "new", label: "New Releases" },
];

const SORT_OPTIONS = [
  { value: "trending", label: "Trending" },
  { value: "top_rated", label: "Top Rated" },
  { value: "new_releases", label: "New Releases" },
  { value: "az", label: "A–Z" },
];

const FILTER_QUERIES: Record<string, string> = {
  marvel: "avengers",
  dc: "batman",
  manga: "naruto",
  indie: "saga",
  "sa-local": "kwezi",
};

type ComicItem = {
  id: string;
  title: string;
  cover_url: string | null;
  publisher_name?: string | null;
  genres?: string[];
  avg_rating?: number;
  badge?: "HOT" | "NEW" | null;
  emoji?: string;
};

interface DiscoverClientProps {
  initialComics: ComicItem[];
}

export default function DiscoverClient({ initialComics }: DiscoverClientProps) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [sort, setSort] = useState("trending");
  const [comics, setComics] = useState<ComicItem[]>(initialComics);
  const [loading, setLoading] = useState(false);

  const fetchComics = useCallback(async (filter: string, sortBy: string) => {
    setLoading(true);
    try {
      let results: ComicItem[] = [];

      if (filter === "all") {
        const res = await fetch("/api/comics/trending?limit=20");
        const data = await res.json();
        results = (data.results || []).map((c: ComicItem, i: number) => ({
          ...c,
          badge: i < 3 ? ("HOT" as const) : null,
        }));
      } else if (filter === "new") {
        const res = await fetch("/api/comics/new-releases?limit=20");
        const data = await res.json();
        results = (data.results || []).map((c: ComicItem) => ({ ...c, badge: "NEW" as const }));
      } else {
        const query = FILTER_QUERIES[filter] || filter;
        const res = await fetch(`/api/comics/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        results = data.results || [];
      }

      if (sortBy === "top_rated") results.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
      else if (sortBy === "az") results.sort((a, b) => a.title.localeCompare(b.title));

      setComics(results);
    } catch {
      setComics([]);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleFilterChange(filter: string) {
    setActiveFilter(filter);
    fetchComics(filter, sort);
  }

  function handleSortChange(newSort: string) {
    setSort(newSort);
    // Sort current comics client-side if possible, else re-fetch
    if (newSort === "top_rated") {
      setComics((prev) => [...prev].sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0)));
    } else if (newSort === "az") {
      setComics((prev) => [...prev].sort((a, b) => a.title.localeCompare(b.title)));
    } else {
      fetchComics(activeFilter, newSort);
    }
  }

  return (
    <>
      {/* Page header */}
      <div style={{ backgroundColor: "#0a0a0a", borderBottom: "4px solid #ffd600", padding: "clamp(24px, 4vw, 40px) 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.3em", color: "#ffd600", marginBottom: 4 }}>
            PANELPASS
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2rem, 6vw, 4.5rem)", letterSpacing: "0.05em", color: "white", margin: "0 0 16px", lineHeight: 0.9 }}>
            DISCOVER COMICS
          </h1>
          <div style={{ maxWidth: 540 }}>
            <SearchBar placeholder="Search titles, series, publishers..." />
          </div>
        </div>
      </div>

      {/* Filter tabs + sort */}
      <div style={{ borderBottom: "3px solid #0a0a0a", backgroundColor: "white", position: "sticky", top: 64, zIndex: 100 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 0, overflowX: "auto", flexShrink: 0, scrollbarWidth: "none" }}>
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleFilterChange(tab.id)}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "clamp(0.75rem, 2vw, 0.9rem)",
                  letterSpacing: "0.05em",
                  padding: "12px clamp(10px, 2vw, 18px)",
                  border: "none",
                  borderBottom: activeFilter === tab.id ? "4px solid #e8170f" : "4px solid transparent",
                  backgroundColor: "transparent",
                  color: activeFilter === tab.id ? "#e8170f" : "#0a0a0a",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "color 0.15s, border-color 0.15s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "0.85rem",
              letterSpacing: "0.05em",
              padding: "7px 30px 7px 12px",
              border: "2px solid #0a0a0a",
              boxShadow: "3px 3px 0 #0a0a0a",
              backgroundColor: "white",
              cursor: "pointer",
              outline: "none",
              appearance: "none",
              backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='%230a0a0a' d='M5 6L0 0h10z'/%3E%3C/svg%3E\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              flexShrink: 0,
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>SORT: {opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Comics grid */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "clamp(20px, 4vw, 40px) 16px" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "#666", marginBottom: 20, fontWeight: 600 }}>
          {loading ? "Loading..." : `${comics.length} comics found`}
        </div>

        <div className="discover-grid">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} style={{ border: "3px solid #0a0a0a", backgroundColor: "white", boxShadow: "4px 4px 0 #0a0a0a" }}>
                  <div style={{ paddingTop: "140%", backgroundColor: "#e8e2d8", animation: "pulse 1.4s ease-in-out infinite" }} />
                  <div style={{ padding: "8px 10px" }}>
                    <div style={{ height: 14, backgroundColor: "#e8e2d8", marginBottom: 6, animation: "pulse 1.4s ease-in-out infinite" }} />
                    <div style={{ height: 10, width: "55%", backgroundColor: "#e8e2d8", animation: "pulse 1.4s ease-in-out infinite" }} />
                  </div>
                </div>
              ))
            : comics.length === 0
            ? null
            : comics.map((comic, i) => (
                <ComicCard
                  key={comic.id}
                  comic={comic}
                  size="md"
                  priority={i < 6}
                />
              ))}
        </div>

        {!loading && comics.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 20px", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", letterSpacing: "0.1em", color: "#555" }}>
            NO COMICS FOUND
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        .discover-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 20px;
        }
        @media (max-width: 480px) {
          .discover-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
        }
        @media (min-width: 481px) and (max-width: 768px) {
          .discover-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 14px;
          }
        }
        @media (min-width: 769px) and (max-width: 1024px) {
          .discover-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
          }
        }
        @media (min-width: 1025px) {
          .discover-grid {
            grid-template-columns: repeat(5, 1fr);
            gap: 20px;
          }
        }
      `}</style>
    </>
  );
}
