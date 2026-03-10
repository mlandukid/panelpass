"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import ComicCard from "./ComicCard";
import type { Comic } from "@/lib/types";

interface ComicWithMeta extends Partial<Comic> {
  id: string;
  title: string;
  emoji?: string;
  publisher_name?: string;
  badge?: "HOT" | "NEW" | null;
  rank?: number;
}

interface ComicGridProps {
  initialComics?: ComicWithMeta[];
  fetchUrl?: string;
  columns?: 2 | 3 | 4 | 5 | 6;
  cardSize?: "sm" | "md" | "lg";
  showRanks?: boolean;
  pageSize?: number;
}

export default function ComicGrid({
  initialComics = [],
  fetchUrl,
  columns = 4,
  cardSize = "md",
  showRanks = false,
  pageSize = 20,
}: ComicGridProps) {
  const [comics, setComics] = useState<ComicWithMeta[]>(initialComics);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(!!fetchUrl);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore || !fetchUrl) return;
    setLoading(true);

    try {
      const sep = fetchUrl.includes("?") ? "&" : "?";
      const res = await fetch(`${fetchUrl}${sep}page=${page + 1}&limit=${pageSize}`);
      const data = await res.json();
      const newComics: ComicWithMeta[] = data.results || data || [];

      if (newComics.length < pageSize) {
        setHasMore(false);
      }

      setComics((prev) => [...prev, ...newComics]);
      setPage((p) => p + 1);
    } catch (err) {
      console.error("Failed to load more comics:", err);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, fetchUrl, page, pageSize]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, [loadMore]);

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap: "24px",
  };

  const mobileGridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  };

  if (comics.length === 0 && !loading) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "60px 20px",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "1.5rem",
          letterSpacing: "0.1em",
          color: "#555",
        }}
      >
        NO COMICS FOUND
      </div>
    );
  }

  return (
    <div>
      <div
        style={gridStyle}
        className="comic-grid"
      >
        {comics.map((comic, index) => (
          <div key={comic.id} style={{ display: "flex", justifyContent: "center" }}>
            <ComicCard
              comic={{ ...comic, rank: showRanks ? index + 1 : comic.rank }}
              size={cardSize}
              showRank={showRanks}
            />
          </div>
        ))}

        {/* Skeleton loaders */}
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={`skeleton-${i}`} style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  width: cardSize === "sm" ? 120 : cardSize === "lg" ? 220 : 160,
                  border: "3px solid #0a0a0a",
                }}
              >
                <div
                  className="skeleton"
                  style={{ height: cardSize === "sm" ? 100 : cardSize === "lg" ? 220 : 160 }}
                />
                <div style={{ padding: "8px 12px" }}>
                  <div className="skeleton" style={{ height: 16, marginBottom: 6 }} />
                  <div className="skeleton" style={{ height: 12, width: "60%" }} />
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Sentinel for infinite scroll */}
      <div ref={sentinelRef} style={{ height: 1, marginTop: 40 }} />

      {!hasMore && comics.length > 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "32px",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1rem",
            letterSpacing: "0.15em",
            color: "#888",
            borderTop: "2px solid #e8e2d8",
          }}
        >
          — END OF COMICS —
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .comic-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 12px !important;
          }
        }
        @media (max-width: 480px) {
          .comic-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      `}</style>
    </div>
  );
}
