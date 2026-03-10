"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ComicCard from "@/components/ComicCard";
import StarRating from "@/components/StarRating";
import type { Profile } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

const MOCK_PROFILE: Profile & { followers_count: number; following_count: number } = {
  id: "mock-profile",
  username: "themba_reads",
  display_name: "Themba Mokoena",
  avatar_url: null,
  bio: "Cape Town comic nerd. Marvel > DC (don't @ me). Big fan of SA Local titles. Reading list never shrinks 📚",
  location: "Cape Town, South Africa",
  subscription_tier: "unlimited",
  total_comics_read: 342,
  total_ratings: 289,
  created_at: "2023-06-15T00:00:00Z",
  followers_count: 127,
  following_count: 84,
};

const MOCK_READ_COMICS = [
  { id: "m1", title: "Spider-Man #1", emoji: "🕷️", publisher_name: "Marvel", genres: ["Action"], avg_rating: 4.8, cover_url: null },
  { id: "m2", title: "Batman: Year One", emoji: "🦇", publisher_name: "DC", genres: ["Noir"], avg_rating: 4.9, cover_url: null },
  { id: "m3", title: "One Piece Vol.100", emoji: "⚡", publisher_name: "Manga", genres: ["Adventure"], avg_rating: 5.0, cover_url: null },
  { id: "m4", title: "Kwezi #1", emoji: "🇿🇦", publisher_name: "SA Local", genres: ["Superhero"], avg_rating: 4.7, cover_url: null },
];

const MOCK_WANT_COMICS = [
  { id: "w1", title: "Saga #1", emoji: "🩸", publisher_name: "Image", genres: ["Sci-Fi"], avg_rating: 4.6, cover_url: null },
  { id: "w2", title: "Sandman Vol.1", emoji: "🌙", publisher_name: "DC", genres: ["Fantasy"], avg_rating: 4.9, cover_url: null },
];

const MOCK_REVIEWS = [
  {
    id: "rev1",
    comic_title: "The Amazing Spider-Man #1",
    comic_emoji: "🕷️",
    comic_id: "mock-1",
    rating: 5,
    review_text: "One of the best Spider-Man runs in years. The artwork is incredible.",
    created_at: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
  },
  {
    id: "rev2",
    comic_title: "Batman: The Long Halloween",
    comic_emoji: "🦇",
    comic_id: "mock-2",
    rating: 4.5,
    review_text: "A masterpiece of noir storytelling. Essential Batman reading.",
    created_at: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
  },
];

const MOCK_LISTS = [
  { id: "l1", title: "My Top SA Comics", count: 12, is_public: true },
  { id: "l2", title: "2024 Reading Challenge", count: 25, is_public: true },
  { id: "l3", title: "Best Marvel Runs", count: 8, is_public: false },
];

const TABS = ["Read", "Want to Read", "Reviews", "Lists"] as const;
type Tab = (typeof TABS)[number];

function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const [profile, setProfile] = useState<typeof MOCK_PROFILE | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("Read");
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("username", username)
          .single();

        if (profileData) {
          setProfile({ ...profileData, followers_count: 0, following_count: 0 });
          setIsCurrentUser(user.id === profileData.id);
        } else {
          setProfile(MOCK_PROFILE);
        }
      } else {
        setProfile(MOCK_PROFILE);
      }
      setLoading(false);
    }

    loadProfile();
  }, [username]);

  if (loading) {
    return (
      <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "60px 20px" }}>
          <div className="skeleton" style={{ height: 200, border: "3px solid #0a0a0a" }} />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "80px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", letterSpacing: "0.1em" }}>
            USER NOT FOUND
          </div>
        </div>
      </div>
    );
  }

  const initials = (profile.display_name || profile.username).slice(0, 2).toUpperCase();
  const joinDate = new Date(profile.created_at).toLocaleDateString("en-ZA", {
    month: "long",
    year: "numeric",
  });

  return (
    <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh" }}>
      <Navbar />

      {/* Cover banner */}
      <div
        style={{
          height: 200,
          background: "linear-gradient(135deg, #0057d9 0%, #7c3aed 50%, #e8170f 100%)",
          borderBottom: "4px solid #0a0a0a",
          position: "relative",
        }}
      >
        {/* Halftone overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "12px 12px",
          }}
        />
      </div>

      {/* Profile info */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 24,
            marginTop: -50,
            marginBottom: 32,
            flexWrap: "wrap",
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              border: "4px solid #0a0a0a",
              backgroundColor: "#ffd600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              flexShrink: 0,
              boxShadow: "5px 5px 0 #0a0a0a",
            }}
          >
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.5rem", color: "#0a0a0a" }}>
                {initials}
              </span>
            )}
          </div>

          {/* Name and details */}
          <div style={{ flex: 1, minWidth: 0, paddingBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <h1
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2rem",
                  letterSpacing: "0.05em",
                  color: "#0a0a0a",
                  margin: 0,
                }}
              >
                {profile.display_name || profile.username}
              </h1>
              {profile.subscription_tier !== "free" && (
                <span
                  style={{
                    backgroundColor: "#ffd600",
                    color: "#0a0a0a",
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.7rem",
                    padding: "2px 8px",
                    border: "2px solid #0a0a0a",
                    letterSpacing: "0.1em",
                  }}
                >
                  ⚡ {profile.subscription_tier.toUpperCase()}
                </span>
              )}
            </div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#666", marginBottom: 4 }}>
              @{profile.username}
            </div>
            {profile.bio && (
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.95rem", color: "#333", margin: "8px 0 4px", maxWidth: 500 }}>
                {profile.bio}
              </p>
            )}
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "#666" }}>
                📍 {profile.location}
              </span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "#666" }}>
                📅 Joined {joinDate}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 12, paddingBottom: 8 }}>
            {isCurrentUser ? (
              <Link
                href="/settings"
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.9rem",
                  letterSpacing: "0.08em",
                  padding: "8px 20px",
                  border: "2px solid #0a0a0a",
                  boxShadow: "3px 3px 0 #0a0a0a",
                  backgroundColor: "white",
                  color: "#0a0a0a",
                  textDecoration: "none",
                  display: "inline-block",
                }}
              >
                EDIT PROFILE
              </Link>
            ) : (
              <button
                onClick={() => setFollowing(!following)}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.9rem",
                  letterSpacing: "0.08em",
                  padding: "8px 20px",
                  border: "2px solid #0a0a0a",
                  boxShadow: "3px 3px 0 #0a0a0a",
                  backgroundColor: following ? "#0a0a0a" : "#ffd600",
                  color: following ? "white" : "#0a0a0a",
                  cursor: "pointer",
                }}
              >
                {following ? "✓ FOLLOWING" : "+ FOLLOW"}
              </button>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, auto)",
            gap: 2,
            marginBottom: 40,
            border: "3px solid #0a0a0a",
            boxShadow: "5px 5px 0 #0a0a0a",
            backgroundColor: "white",
            width: "fit-content",
          }}
          className="stats-row"
        >
          {[
            { label: "COMICS READ", value: profile.total_comics_read.toLocaleString(), emoji: "📚" },
            { label: "RATINGS", value: profile.total_ratings.toLocaleString(), emoji: "⭐" },
            { label: "FOLLOWERS", value: profile.followers_count.toLocaleString(), emoji: "👥" },
            { label: "FOLLOWING", value: profile.following_count.toLocaleString(), emoji: "👤" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              style={{
                padding: "16px 28px",
                textAlign: "center",
                borderRight: i < 3 ? "2px solid #0a0a0a" : "none",
              }}
            >
              <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>{stat.emoji}</div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.8rem",
                  letterSpacing: "0.05em",
                  color: "#0a0a0a",
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.65rem",
                  letterSpacing: "0.15em",
                  color: "#666",
                  marginTop: 2,
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Tab navigation */}
        <div style={{ borderBottom: "3px solid #0a0a0a", marginBottom: 36 }}>
          <div style={{ display: "flex", gap: 0 }}>
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.08em",
                  padding: "12px 24px",
                  border: "none",
                  borderBottom: activeTab === tab ? "4px solid #e8170f" : "4px solid transparent",
                  backgroundColor: "transparent",
                  color: activeTab === tab ? "#e8170f" : "#0a0a0a",
                  cursor: "pointer",
                  transition: "color 0.15s, border-color 0.15s",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        {activeTab === "Read" && (
          <div>
            <div
              style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 20 }}
              className="profile-comics-grid"
            >
              {MOCK_READ_COMICS.map((comic) => (
                <ComicCard key={comic.id} comic={comic} size="md" />
              ))}
            </div>
          </div>
        )}

        {activeTab === "Want to Read" && (
          <div>
            <div
              style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 20 }}
              className="profile-comics-grid"
            >
              {MOCK_WANT_COMICS.map((comic) => (
                <ComicCard key={comic.id} comic={comic} size="md" />
              ))}
            </div>
          </div>
        )}

        {activeTab === "Reviews" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 700 }}>
            {MOCK_REVIEWS.map((review) => (
              <div
                key={review.id}
                style={{
                  backgroundColor: "white",
                  border: "3px solid #0a0a0a",
                  boxShadow: "4px 4px 0 #0a0a0a",
                  padding: "20px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: "1.5rem" }}>{review.comic_emoji}</span>
                  <div>
                    <Link
                      href={`/comic/${review.comic_id}`}
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "1rem",
                        color: "#0057d9",
                        textDecoration: "none",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {review.comic_title}
                    </Link>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <StarRating value={review.rating} readOnly size="sm" />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem", color: "#666" }}>
                        {timeAgo(review.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", lineHeight: 1.6, color: "#333", margin: 0 }}>
                  {review.review_text}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Lists" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }} className="lists-grid">
            {MOCK_LISTS.map((list) => (
              <div
                key={list.id}
                style={{
                  backgroundColor: "white",
                  border: "3px solid #0a0a0a",
                  boxShadow: "4px 4px 0 #0a0a0a",
                  padding: "20px",
                  cursor: "pointer",
                  transition: "transform 0.1s, box-shadow 0.1s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translate(-2px, -2px)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "6px 6px 0 #0a0a0a";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "4px 4px 0 #0a0a0a";
                }}
              >
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.1rem",
                    letterSpacing: "0.05em",
                    color: "#0a0a0a",
                    marginBottom: 8,
                  }}
                >
                  {list.title}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "#666" }}>
                    {list.count} comics
                  </span>
                  <span
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "0.65rem",
                      letterSpacing: "0.1em",
                      padding: "2px 8px",
                      border: "1.5px solid #0a0a0a",
                      backgroundColor: list.is_public ? "#22c55e" : "#888",
                      color: "white",
                    }}
                  >
                    {list.is_public ? "PUBLIC" : "PRIVATE"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ paddingBottom: 60 }} />
      </div>

      <style>{`
        @media (max-width: 768px) {
          .stats-row { grid-template-columns: repeat(2, auto) !important; }
          .profile-comics-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .lists-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
