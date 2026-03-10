"use client";

import { useState, useEffect } from "react";
import StarRating from "./StarRating";
import type { Comic } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

interface RatingModalProps {
  comic: Comic & { emoji?: string };
  onClose: () => void;
  onSubmit?: (rating: number, review: string, spoilers: boolean) => void;
  existingRating?: number;
  existingReview?: string;
}

export default function RatingModal({
  comic,
  onClose,
  onSubmit,
  existingRating = 0,
  existingReview = "",
}: RatingModalProps) {
  const [rating, setRating] = useState(existingRating);
  const [review, setReview] = useState(existingReview);
  const [spoilers, setSpoilers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating before submitting.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comic_id: comic.id,
          rating,
          review_text: review.trim() || null,
          review_contains_spoilers: spoilers,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit rating.");
        return;
      }

      setSuccess(true);
      onSubmit?.(rating, review, spoilers);
      setTimeout(onClose, 1200);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content" style={{ maxWidth: 540 }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "none",
            border: "2px solid #0a0a0a",
            width: 32,
            height: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.2rem",
          }}
        >
          ✕
        </button>

        {success ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>💥</div>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "2rem",
                color: "#22c55e",
                letterSpacing: "0.1em",
              }}
            >
              RATING SAVED!
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.4rem",
                letterSpacing: "0.08em",
                marginBottom: 4,
                paddingRight: 40,
              }}
            >
              RATE THIS COMIC
            </div>

            {/* Comic info */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
                padding: "10px",
                backgroundColor: "#f5f0e8",
                border: "2px solid #0a0a0a",
              }}
            >
              <span style={{ fontSize: "2rem" }}>{(comic as any).emoji || "📖"}</span>
              <div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.1rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  {comic.title}
                </div>
                {comic.series_name && (
                  <div
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: "0.8rem",
                      color: "#555",
                    }}
                  >
                    {comic.series_name}
                  </div>
                )}
              </div>
            </div>

            {/* Star rating */}
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  display: "block",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.9rem",
                  letterSpacing: "0.08em",
                  marginBottom: 8,
                  color: "#555",
                }}
              >
                YOUR RATING
              </label>
              <StarRating value={rating} onChange={setRating} size="lg" showLabel />
            </div>

            {/* Review text */}
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.9rem",
                  letterSpacing: "0.08em",
                  marginBottom: 8,
                  color: "#555",
                }}
              >
                REVIEW (OPTIONAL)
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your thoughts about this comic..."
                rows={4}
                className="input-comic"
                style={{
                  resize: "vertical",
                  minHeight: 100,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              />
            </div>

            {/* Spoilers checkbox */}
            {review.trim() && (
              <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  id="spoilers"
                  checked={spoilers}
                  onChange={(e) => setSpoilers(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: "#e8170f", cursor: "pointer" }}
                />
                <label
                  htmlFor="spoilers"
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.9rem",
                    cursor: "pointer",
                  }}
                >
                  This review contains spoilers
                </label>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                style={{
                  backgroundColor: "#fff0f0",
                  border: "2px solid #e8170f",
                  padding: "8px 12px",
                  marginBottom: 16,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.85rem",
                  color: "#e8170f",
                }}
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || rating === 0}
              className="btn-comic btn-comic-red"
              style={{
                width: "100%",
                opacity: loading || rating === 0 ? 0.6 : 1,
                cursor: loading || rating === 0 ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "SUBMITTING..." : existingRating ? "UPDATE RATING" : "SUBMIT RATING"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
