"use client";

import { useState } from "react";
import StarRating from "./StarRating";
import type { Rating } from "@/lib/types";

interface ReviewCardProps {
  rating: Rating & {
    profiles?: {
      username: string;
      display_name?: string | null;
      avatar_url?: string | null;
    };
  };
  showComic?: boolean;
  rotated?: boolean;
}

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString("en-ZA", { month: "short", year: "numeric" });
}

export default function ReviewCard({ rating, showComic = false, rotated = false }: ReviewCardProps) {
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(rating.likes_count);

  const username = rating.profiles?.username || "anonymous";
  const displayName = rating.profiles?.display_name || username;
  const avatarUrl = rating.profiles?.avatar_url;

  const initials = displayName.slice(0, 2).toUpperCase();

  function handleLike() {
    if (!liked) {
      setLiked(true);
      setLikesCount((c) => c + 1);
    } else {
      setLiked(false);
      setLikesCount((c) => Math.max(0, c - 1));
    }
  }

  return (
    <div
      style={{
        backgroundColor: "white",
        border: "3px solid #0a0a0a",
        boxShadow: "5px 5px 0px #0a0a0a",
        padding: "20px",
        position: "relative",
        transform: rotated
          ? `rotate(${Math.random() > 0.5 ? "1.5deg" : "-1.5deg"})`
          : "none",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
        {/* Avatar */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "3px solid #0a0a0a",
            backgroundColor: "#ffd600",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.1rem",
                color: "#0a0a0a",
              }}
            >
              {initials}
            </span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1rem",
              letterSpacing: "0.05em",
              color: "#0a0a0a",
            }}
          >
            {displayName}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <StarRating value={rating.rating} readOnly size="sm" />
            <span
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.7rem",
                color: "#666",
              }}
            >
              {timeAgo(rating.created_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Review text */}
      {rating.review_text && (
        <div style={{ marginBottom: 12 }}>
          {rating.review_contains_spoilers && !spoilerRevealed ? (
            <div
              style={{
                position: "relative",
                cursor: "pointer",
              }}
              onClick={() => setSpoilerRevealed(true)}
            >
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                  color: "#0a0a0a",
                  margin: 0,
                  filter: "blur(5px)",
                  userSelect: "none",
                }}
              >
                {rating.review_text}
              </p>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    backgroundColor: "#0a0a0a",
                    color: "white",
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.8rem",
                    padding: "4px 12px",
                    letterSpacing: "0.1em",
                    border: "2px solid #ffd600",
                  }}
                >
                  ⚠️ SPOILERS — Click to reveal
                </span>
              </div>
            </div>
          ) : (
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                lineHeight: 1.6,
                color: "#0a0a0a",
                margin: 0,
              }}
            >
              {rating.review_text}
            </p>
          )}
          {rating.review_contains_spoilers && (
            <span
              style={{
                display: "inline-block",
                marginTop: 4,
                backgroundColor: "#ffd600",
                border: "1.5px solid #0a0a0a",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.65rem",
                padding: "1px 6px",
                letterSpacing: "0.1em",
              }}
            >
              CONTAINS SPOILERS
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={handleLike}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: "none",
            border: "2px solid #0a0a0a",
            padding: "3px 10px",
            cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.8rem",
            fontWeight: 600,
            backgroundColor: liked ? "#ffd600" : "transparent",
            boxShadow: liked ? "2px 2px 0 #0a0a0a" : "none",
            transition: "background-color 0.1s",
          }}
        >
          <span>{liked ? "❤️" : "🤍"}</span>
          <span>{likesCount}</span>
        </button>
      </div>
    </div>
  );
}
