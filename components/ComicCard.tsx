"use client";

import Image from "next/image";
import Link from "next/link";
import PublisherBadge from "./PublisherBadge";
import StarRating from "./StarRating";
import type { Comic } from "@/lib/types";

interface ComicCardProps {
  comic: Partial<Comic> & {
    id: string;
    title: string;
    emoji?: string;
    publisher_name?: string | null;
    badge?: "HOT" | "NEW" | null;
    rank?: number;
  };
  size?: "sm" | "md" | "lg";
  showRank?: boolean;
  priority?: boolean;
}

const GRADIENT_COLORS: Record<string, string> = {
  "🕷️": "linear-gradient(135deg, #e8170f 0%, #7c0a0a 100%)",
  "🦇": "linear-gradient(135deg, #0a0a0a 0%, #1a1a4e 100%)",
  "⚡": "linear-gradient(135deg, #ffd600 0%, #ff6b00 100%)",
  "🇿🇦": "linear-gradient(135deg, #22c55e 0%, #166534 100%)",
  "🩸": "linear-gradient(135deg, #e8170f 0%, #7c3aed 100%)",
  "🦸": "linear-gradient(135deg, #e8170f 0%, #0057d9 100%)",
  "🔱": "linear-gradient(135deg, #0057d9 0%, #00b4d8 100%)",
};

const DEFAULT_GRADIENT = "linear-gradient(135deg, #0057d9 0%, #7c3aed 100%)";

export default function ComicCard({ comic, size = "md", showRank = false, priority = false }: ComicCardProps) {
  const isSmall = size === "sm";
  const isLarge = size === "lg";

  // aspect ratio-based heights instead of fixed widths — fluid in grid
  const coverAspect = isSmall ? "75%" : isLarge ? "145%" : "130%";
  const cardWidth = isSmall ? 120 : isLarge ? 220 : undefined; // undefined = fluid

  const gradient = comic.emoji
    ? GRADIENT_COLORS[comic.emoji] || DEFAULT_GRADIENT
    : DEFAULT_GRADIENT;

  const genre = comic.genres?.[0];
  const rating = comic.avg_rating || 0;

  return (
    <Link
      href={`/comic/${comic.id}`}
      style={{ textDecoration: "none", display: "block", width: cardWidth ?? "100%" }}
      className="card-hover"
    >
      <div
        style={{
          width: "100%",
          border: "3px solid #0a0a0a",
          boxShadow: "5px 5px 0px #0a0a0a",
          backgroundColor: "white",
          position: "relative",
          transition: "transform 0.15s ease, box-shadow 0.15s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translate(-3px, -3px)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "8px 8px 0px #0a0a0a";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translate(0, 0)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "5px 5px 0px #0a0a0a";
        }}
      >
        {/* Rank overlay */}
        {showRank && comic.rank && (
          <div
            style={{
              position: "absolute",
              top: -10,
              left: -10,
              zIndex: 10,
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: isLarge ? "3rem" : "2rem",
              lineHeight: 1,
              color: "transparent",
              WebkitTextStroke: "3px #0a0a0a",
              pointerEvents: "none",
              textShadow: "2px 2px 0 rgba(255,255,255,0.8)",
            }}
          >
            {comic.rank}
          </div>
        )}

        {/* Badge */}
        {comic.badge && (
          <div
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              zIndex: 10,
              backgroundColor: comic.badge === "HOT" ? "#e8170f" : "#ffd600",
              color: comic.badge === "HOT" ? "white" : "#0a0a0a",
              border: "2px solid #0a0a0a",
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "0.65rem",
              padding: "2px 6px",
              letterSpacing: "0.1em",
            }}
          >
            {comic.badge === "HOT" ? "🔥 HOT" : "✨ NEW"}
          </div>
        )}

        {/* Cover — aspect-ratio based, fluid */}
        <div
          style={{
            width: "100%",
            paddingTop: coverAspect,
            position: "relative",
            overflow: "hidden",
            borderBottom: "3px solid #0a0a0a",
          }}
        >
          {comic.cover_url ? (
            <Image
              src={comic.cover_url}
              alt={comic.title}
              fill
              priority={priority}
              style={{ objectFit: "cover", position: "absolute", top: 0, left: 0 }}
              sizes="(max-width: 480px) 45vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, 18vw"
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: gradient,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {comic.emoji && (
                <span style={{ fontSize: isLarge ? "3rem" : "2rem" }}>{comic.emoji}</span>
              )}
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: isSmall ? "6px 8px" : "8px 12px" }}>
          {/* Publisher badge */}
          {comic.publisher_name && (
            <div style={{ marginBottom: 4 }}>
              <PublisherBadge publisher={comic.publisher_name} size="sm" />
            </div>
          )}

          {/* Title */}
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: isSmall ? "0.85rem" : isLarge ? "1.1rem" : "0.95rem",
              letterSpacing: "0.05em",
              color: "#0a0a0a",
              lineHeight: 1.2,
              marginBottom: 4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {comic.title}
          </div>

          {/* Rating */}
          {rating > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
              <StarRating value={rating} readOnly size="sm" />
              {!isSmall && (
                <span
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    color: "#0a0a0a",
                  }}
                >
                  {rating.toFixed(1)}
                </span>
              )}
            </div>
          )}

          {/* Genre tag */}
          {genre && !isSmall && (
            <span
              style={{
                display: "inline-block",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.65rem",
                fontWeight: 600,
                color: "#0a0a0a",
                backgroundColor: "#f5f0e8",
                border: "1.5px solid #0a0a0a",
                padding: "1px 6px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {genre}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
