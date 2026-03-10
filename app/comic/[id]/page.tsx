"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import StarRating from "@/components/StarRating";
import PublisherBadge from "@/components/PublisherBadge";
import ReadingStatusButton from "@/components/ReadingStatusButton";
import ReviewCard from "@/components/ReviewCard";
import RatingModal from "@/components/RatingModal";

type ComicData = {
  id: string;
  title: string;
  issue_number?: string | null;
  series_name?: string | null;
  description?: string | null;
  cover_url?: string | null;
  publisher_name?: string | null;
  genres?: string[] | null;
  avg_rating?: number;
  total_ratings?: number;
  release_date?: string | null;
  age_rating?: string | null;
  page_count?: number | null;
  external_id?: string | null;
};

const MOCK_REVIEWS = [
  {
    id: "r1", user_id: "u1", comic_id: "mock-1", rating: 5,
    review_text: "Absolutely phenomenal. The artwork is breathtaking and the story hits different. Cape Town readers — this is a MUST buy!",
    review_contains_spoilers: false, likes_count: 34,
    created_at: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    profiles: { username: "sipho_spidey", display_name: "Sipho D.", avatar_url: null },
  },
  {
    id: "r2", user_id: "u2", comic_id: "mock-1", rating: 4.5,
    review_text: "Great start but the pacing felt a little rushed in the middle act. The cover variants are stunning though.",
    review_contains_spoilers: false, likes_count: 18,
    created_at: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
    profiles: { username: "lerato_reads", display_name: "Lerato M.", avatar_url: null },
  },
];

export default function ComicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [comic, setComic] = useState<ComicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [bwMode, setBwMode] = useState(false);
  const [bwTransitioning, setBwTransitioning] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/comics/${id}`);
        if (res.ok) {
          const data = await res.json();
          setComic(data.comic);
        }
      } catch {
        // leave as null — show not found
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  function toggleBw() {
    setBwTransitioning(true);
    setBwMode((prev) => !prev);
    setTimeout(() => setBwTransitioning(false), 600);
  }

  if (loading) {
    return (
      <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "60px 20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 48 }} className="comic-hero-grid">
            <div className="skeleton" style={{ aspectRatio: "2/3", border: "4px solid #0a0a0a" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
              <div className="skeleton" style={{ height: 20, width: 120 }} />
              <div className="skeleton" style={{ height: 52, width: "80%" }} />
              <div className="skeleton" style={{ height: 24, width: 160 }} />
              <div className="skeleton" style={{ height: 80, width: "100%" }} />
            </div>
          </div>
        </div>
        <style>{`.comic-hero-grid { grid-template-columns: 1fr !important; }`}</style>
      </div>
    );
  }

  if (!comic) {
    return (
      <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "80px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", letterSpacing: "0.1em", marginBottom: 16 }}>
            COMIC NOT FOUND
          </div>
          <a href="/discover" className="btn-comic">BACK TO DISCOVER</a>
        </div>
      </div>
    );
  }

  const avgRating = comic.avg_rating || 0;
  const totalRatings = comic.total_ratings || 0;

  return (
    <div
      style={{
        backgroundColor: "#f5f0e8",
        minHeight: "100vh",
        filter: bwMode ? "grayscale(100%) contrast(1.1)" : "none",
        transition: "filter 0.5s ease",
      }}
    >
      <Navbar />

      {/* B&W mode banner */}
      {bwMode && (
        <div style={{
          backgroundColor: "#0a0a0a",
          borderBottom: "3px solid #555",
          padding: "8px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "0.85rem",
          letterSpacing: "0.15em",
          color: "#aaa",
        }}>
          <span>◑ BLACK & WHITE MODE ACTIVE</span>
          <button
            onClick={toggleBw}
            style={{ background: "none", border: "1px solid #555", color: "#aaa", cursor: "pointer", padding: "2px 12px", fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.1em" }}
          >
            RESTORE COLOUR
          </button>
        </div>
      )}

      {/* Hero */}
      <div style={{ backgroundColor: "#0a0a0a", borderBottom: "4px solid #ffd600", padding: "clamp(24px,4vw,48px) 20px" }}>
        <div
          style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "280px 1fr", gap: 40, alignItems: "start" }}
          className="comic-hero-grid"
        >
          {/* Cover */}
          <div style={{ position: "relative" }}>
            <div
              style={{
                border: "4px solid #ffd600",
                boxShadow: "8px 8px 0px #ffd600",
                aspectRatio: "2/3",
                backgroundColor: "#111",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {comic.cover_url ? (
                <Image
                  src={comic.cover_url}
                  alt={comic.title}
                  fill
                  priority
                  style={{ objectFit: "cover" }}
                  sizes="(max-width: 768px) 90vw, 280px"
                />
              ) : (
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#1a1a3e,#0a0a0a)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                  <span style={{ fontSize: "5rem" }}>📖</span>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", color: "#555", letterSpacing: "0.15em" }}>NO COVER ART</span>
                </div>
              )}
            </div>

            {/* B&W toggle button — sits below cover */}
            <button
              onClick={toggleBw}
              style={{
                marginTop: 12,
                width: "100%",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.9rem",
                letterSpacing: "0.12em",
                padding: "10px 16px",
                border: bwMode ? "3px solid #aaa" : "3px solid #555",
                boxShadow: bwMode ? "4px 4px 0px #aaa" : "4px 4px 0px #555",
                backgroundColor: bwMode ? "#333" : "transparent",
                color: bwMode ? "#fff" : "#aaa",
                cursor: "pointer",
                transition: "all 0.3s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: bwTransitioning ? 0.6 : 1,
              }}
            >
              {bwMode ? "◑ COLOUR MODE" : "◑ B&W MODE"}
            </button>
          </div>

          {/* Info */}
          <div>
            {comic.publisher_name && (
              <div style={{ marginBottom: 12 }}>
                <PublisherBadge publisher={comic.publisher_name} />
              </div>
            )}

            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2rem,5vw,3.5rem)", letterSpacing: "0.03em", color: "white", margin: "0 0 4px", lineHeight: 0.95 }}>
              {comic.title}
            </h1>

            {comic.series_name && (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "1rem", color: "#aaa", marginBottom: 16 }}>
                {comic.series_name}{comic.issue_number ? ` · Issue #${comic.issue_number}` : ""}
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <StarRating value={avgRating} readOnly size="md" />
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.5rem", color: "#ffd600", letterSpacing: "0.05em" }}>
                {avgRating > 0 ? avgRating.toFixed(1) : "—"}
              </span>
              {totalRatings > 0 && (
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "#aaa" }}>
                  ({totalRatings.toLocaleString()} ratings)
                </span>
              )}
            </div>

            {/* Metadata row */}
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginBottom: 20 }}>
              {comic.release_date && (
                <div>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.65rem", letterSpacing: "0.15em", color: "#666", display: "block" }}>RELEASED</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#ccc" }}>
                    {new Date(comic.release_date).toLocaleDateString("en-ZA", { year: "numeric", month: "long", day: "numeric" })}
                  </span>
                </div>
              )}
              {comic.page_count && (
                <div>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.65rem", letterSpacing: "0.15em", color: "#666", display: "block" }}>PAGES</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#ccc" }}>{comic.page_count}</span>
                </div>
              )}
              {comic.age_rating && (
                <div>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.65rem", letterSpacing: "0.15em", color: "#666", display: "block" }}>RATED</span>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", color: "#ffd600", border: "1.5px solid #ffd600", padding: "1px 6px" }}>{comic.age_rating}</span>
                </div>
              )}
            </div>

            {/* Genre tags */}
            {comic.genres && comic.genres.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 28 }}>
                {comic.genres.map((g) => (
                  <span key={g} style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.1em", padding: "4px 12px", border: "2px solid #555", color: "#ddd" }}>
                    {g}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <ReadingStatusButton comicId={comic.id} />
              <button
                onClick={() => setShowRatingModal(true)}
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.08em", padding: "10px 24px", border: "3px solid #ffd600", boxShadow: "4px 4px 0px #ffd600", backgroundColor: "transparent", color: "#ffd600", cursor: "pointer" }}
              >
                ⭐ RATE THIS COMIC
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "clamp(24px,4vw,48px) 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 40 }} className="content-grid">
          {/* Main */}
          <div>
            {comic.description && (
              <section style={{ marginBottom: 40 }}>
                <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", letterSpacing: "0.1em", color: "#0a0a0a", margin: "0 0 14px", borderBottom: "3px solid #0a0a0a", paddingBottom: 8 }}>
                  SYNOPSIS
                </h2>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "1rem", lineHeight: 1.7, color: "#333" }}>
                  {comic.description}
                </p>
              </section>
            )}

            {/* Your rating */}
            <section style={{ marginBottom: 40 }}>
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", letterSpacing: "0.1em", color: "#0a0a0a", margin: "0 0 14px", borderBottom: "3px solid #0a0a0a", paddingBottom: 8 }}>
                YOUR RATING
              </h2>
              <div style={{ backgroundColor: "white", border: "3px solid #0a0a0a", boxShadow: "5px 5px 0px #0a0a0a", padding: "24px", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                <StarRating value={userRating} onChange={(r) => { setUserRating(r); setShowRatingModal(true); }} size="lg" showLabel />
                {userRating === 0 && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#888" }}>Click a star to rate this comic</span>}
              </div>
            </section>

            {/* Reviews */}
            <section>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, borderBottom: "3px solid #0a0a0a", paddingBottom: 8 }}>
                <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", letterSpacing: "0.1em", color: "#0a0a0a", margin: 0 }}>
                  COMMUNITY REVIEWS ({MOCK_REVIEWS.filter((r) => r.review_text).length})
                </h2>
                <button onClick={() => setShowRatingModal(true)} style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.08em", padding: "6px 16px", border: "2px solid #0a0a0a", boxShadow: "3px 3px 0 #0a0a0a", backgroundColor: "#ffd600", color: "#0a0a0a", cursor: "pointer" }}>
                  + WRITE REVIEW
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {MOCK_REVIEWS.filter((r) => r.review_text).map((r) => (
                  <ReviewCard key={r.id} rating={r as any} />
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div>
            <div style={{ border: "3px solid #0a0a0a", boxShadow: "5px 5px 0px #0a0a0a", backgroundColor: "white", overflow: "hidden", marginBottom: 24 }}>
              <div style={{ backgroundColor: "#0a0a0a", padding: "12px 16px", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", color: "#ffd600" }}>
                COMIC DETAILS
              </div>
              <div style={{ padding: "16px" }}>
                {[
                  { label: "Series", value: comic.series_name },
                  { label: "Issue", value: comic.issue_number ? `#${comic.issue_number}` : null },
                  { label: "Publisher", value: comic.publisher_name },
                  { label: "Released", value: comic.release_date ? new Date(comic.release_date).toLocaleDateString("en-ZA", { year: "numeric", month: "short" }) : null },
                  { label: "Pages", value: comic.page_count ? String(comic.page_count) : null },
                  { label: "Age Rating", value: comic.age_rating },
                ].filter((item) => item.value).map((item) => (
                  <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #e8e2d8", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem" }}>
                    <span style={{ color: "#888", fontWeight: 600 }}>{item.label}</span>
                    <span style={{ color: "#0a0a0a", textAlign: "right", maxWidth: "60%" }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* B&W tip card */}
            <div style={{ border: "3px solid #0a0a0a", boxShadow: "5px 5px 0px #0a0a0a", backgroundColor: "#0a0a0a", padding: "20px", overflow: "hidden" }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", color: "#ffd600", marginBottom: 8 }}>◑ B&W MODE</div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "#aaa", lineHeight: 1.5, margin: "0 0 16px" }}>
                Reading a noir or black & white comic? Switch the page to grayscale for the full ink experience.
              </p>
              <button
                onClick={toggleBw}
                style={{
                  width: "100%",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.9rem",
                  letterSpacing: "0.1em",
                  padding: "10px",
                  border: bwMode ? "3px solid #fff" : "3px solid #555",
                  backgroundColor: bwMode ? "#fff" : "transparent",
                  color: bwMode ? "#0a0a0a" : "#aaa",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: bwMode ? "4px 4px 0 #aaa" : "4px 4px 0 #333",
                }}
              >
                {bwMode ? "◑ RESTORE COLOUR" : "◑ SWITCH TO B&W"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showRatingModal && (
        <RatingModal
          comic={comic as any}
          onClose={() => setShowRatingModal(false)}
          existingRating={userRating}
          onSubmit={(r) => setUserRating(r)}
        />
      )}

      <style>{`
        @media (max-width: 900px) {
          .comic-hero-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          .content-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .comic-hero-grid { gap: 20px !important; }
        }
      `}</style>
    </div>
  );
}
