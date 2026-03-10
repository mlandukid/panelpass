import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import ComicCard from "@/components/ComicCard";
import ReviewCard from "@/components/ReviewCard";
import { getNewReleases } from "@/lib/comicvine";

const FALLBACK_TRENDING = [
  { id: "mock-1", title: "The Amazing Spider-Man #1", emoji: "🕷️", publisher_name: "Marvel", genres: ["Action"], avg_rating: 4.8, cover_url: null, badge: "HOT" as const, rank: 1 },
  { id: "mock-2", title: "Batman: The Long Halloween", emoji: "🦇", publisher_name: "DC", genres: ["Mystery"], avg_rating: 4.9, cover_url: null, badge: "HOT" as const, rank: 2 },
  { id: "mock-3", title: "One Piece Vol. 100", emoji: "⚡", publisher_name: "Manga", genres: ["Adventure"], avg_rating: 5.0, cover_url: null, badge: "HOT" as const, rank: 3 },
  { id: "mock-4", title: "Kwezi #1", emoji: "🇿🇦", publisher_name: "SA Local", genres: ["Superhero"], avg_rating: 4.7, cover_url: null, badge: "NEW" as const, rank: 4 },
  { id: "mock-5", title: "Saga #1", emoji: "🩸", publisher_name: "Image", genres: ["Sci-Fi"], avg_rating: 4.6, cover_url: null, badge: null, rank: 5 },
];

const FAKE_REVIEWS = [
  {
    id: "rev-1",
    user_id: "user-1",
    comic_id: "mock-1",
    rating: 5,
    review_text:
      "This is genuinely one of the best comic runs I've ever read. The artwork is stunning and the story hits different when you're reading it late at night in Cape Town. SA readers will love the themes. HIGHLY recommend!",
    review_contains_spoilers: false,
    likes_count: 42,
    created_at: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    profiles: {
      username: "themba_reads",
      display_name: "Themba M.",
      avatar_url: null,
    },
  },
  {
    id: "rev-2",
    user_id: "user-2",
    comic_id: "mock-2",
    rating: 4.5,
    review_text:
      "Batman: The Long Halloween is a masterclass in noir storytelling. Jeph Loeb and Tim Sale created something timeless here. The mystery kept me guessing til the very end. Cape Town Comic Con changed my life and this book did too!",
    review_contains_spoilers: false,
    likes_count: 28,
    created_at: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    profiles: {
      username: "zandile_comics",
      display_name: "Zandile K.",
      avatar_url: null,
    },
  },
];

const PRICING_TIERS = [
  {
    id: "panel",
    name: "Panel",
    price: 69,
    period: "month",
    features: [
      "Basic comic tracking",
      "100 ratings per month",
      "Community access",
      "Reading lists",
      "Mobile app",
    ],
    featured: false,
  },
  {
    id: "unlimited",
    name: "Unlimited",
    price: 149,
    period: "month",
    features: [
      "Unlimited ratings & reviews",
      "Advanced lists & collections",
      "Priority support",
      "Early access to features",
      "Export your data",
      "Ad-free experience",
    ],
    featured: true,
  },
  {
    id: "squad",
    name: "Squad",
    price: 249,
    period: "month",
    features: [
      "Everything in Unlimited",
      "5 family accounts",
      "Squad reading lists",
      "Early access to betas",
      "Dedicated support",
      "Squad leaderboards",
    ],
    featured: false,
  },
];

const HERO_PANELS_BASE = [
  { emoji: "🦸", publisher: "Marvel", title: "Amazing Spider-Man #1", stars: "⭐⭐⭐⭐⭐", color: "#e8170f" },
  { emoji: "🦇", publisher: "DC", title: "Batman: Year One", stars: "⭐⭐⭐⭐½", color: "#0057d9" },
  { emoji: "⚡", publisher: "Manga", title: "Demon Slayer Vol.1", stars: "⭐⭐⭐⭐⭐", color: "#7c3aed" },
  { emoji: "🇿🇦", publisher: "SA Local", title: "Kwezi #1", stars: "⭐⭐⭐⭐⭐", color: "#22c55e" },
];

const MARQUEE_TEXT =
  "MARVEL • DC • IMAGE COMICS • DARK HORSE • MANGA • SA LOCAL • INDIE • BOOM! STUDIOS • IDW PUBLISHING • VALIANT • ";

export default async function HomePage() {
  // Fetch real comic covers from ComicVine (server-side)
  type TrendingItem = { id: string; title: string; emoji: string; publisher_name: string | null; genres: string[]; avg_rating: number; cover_url: string | null; badge: "HOT" | "NEW" | null; rank: number };
  let trendingComics: TrendingItem[] = FALLBACK_TRENDING;
  let heroPanels: (typeof HERO_PANELS_BASE[0] & { cover_url?: string | null })[] = HERO_PANELS_BASE;

  try {
    const releases = await getNewReleases(9);
    if (releases.length >= 5) {
      trendingComics = releases.slice(0, 5).map((issue, i) => ({
        id: `cv-${issue.id}`,
        title: issue.name || `${issue.volume?.name} #${issue.issue_number}` || "Unknown",
        emoji: FALLBACK_TRENDING[i]?.emoji || "📖",
        publisher_name: issue.volume?.publisher?.name || null,
        genres: [],
        avg_rating: 0,
        cover_url: issue.image?.medium_url || issue.image?.original_url || null,
        badge: (i < 3 ? "HOT" : i === 3 ? "NEW" : null) as "HOT" | "NEW" | null,
        rank: i + 1,
      }));
    }
    if (releases.length >= 9) {
      heroPanels = releases.slice(5, 9).map((issue, i) => ({
        ...HERO_PANELS_BASE[i],
        title: issue.name || `${issue.volume?.name} #${issue.issue_number}` || HERO_PANELS_BASE[i].title,
        cover_url: issue.image?.medium_url || issue.image?.original_url || null,
      }));
    }
  } catch {
    // silently fall back to mock data
  }

  return (
    <div style={{ backgroundColor: "#f5f0e8", minHeight: "100vh", overflowX: "hidden" }}>
      <Navbar />

      {/* HERO */}
      <section className="home-sec hero-sec" style={{ padding: "60px 20px 80px", maxWidth: 1280, margin: "0 auto" }}>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}
          className="hero-grid"
        >
          {/* Left */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "#0a0a0a",
                  color: "#ffd600",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "0.85rem",
                  letterSpacing: "0.15em",
                  padding: "5px 14px",
                  border: "2px solid #ffd600",
                }}
              >
                🇿🇦 MADE FOR SOUTH AFRICA
              </span>
            </div>

            <h1
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(3rem, 7vw, 6rem)",
                lineHeight: 0.95,
                letterSpacing: "0.02em",
                color: "#0a0a0a",
                margin: "0 0 16px",
              }}
            >
              READ.{" "}
              <span style={{ display: "block" }}>RATE.</span>
              <span
                style={{
                  display: "block",
                  WebkitTextStroke: "3px #0a0a0a",
                  color: "transparent",
                }}
              >
                OBSESS.
              </span>
            </h1>

            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "1.15rem",
                lineHeight: 1.6,
                color: "#333",
                marginBottom: 32,
                maxWidth: 480,
              }}
            >
              The ultimate comic book tracker, built for South Africa. Discover thousands of titles, rate what you love, and connect with SA readers.
            </p>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Link
                href="/signup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.1rem",
                  letterSpacing: "0.08em",
                  padding: "14px 32px",
                  backgroundColor: "#e8170f",
                  color: "white",
                  border: "3px solid #0a0a0a",
                  boxShadow: "5px 5px 0px #0a0a0a",
                  textDecoration: "none",
                }}
              >
                Start Reading →
              </Link>
              <Link
                href="/discover"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.1rem",
                  letterSpacing: "0.08em",
                  padding: "14px 32px",
                  backgroundColor: "transparent",
                  color: "#0a0a0a",
                  border: "3px solid #0a0a0a",
                  boxShadow: "5px 5px 0px #0a0a0a",
                  textDecoration: "none",
                }}
              >
                Browse Comics
              </Link>
            </div>
          </div>

          {/* Right — 2x2 panels */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {heroPanels.map((panel, i) => (
              <div
                key={i}
                className="hero-panel-card"
                style={{
                  border: "3px solid #0a0a0a",
                  boxShadow: "5px 5px 0px #0a0a0a",
                  backgroundColor: "white",
                  overflow: "hidden",
                  position: "relative",
                  transform: i % 2 === 0 ? "rotate(-1deg)" : "rotate(1deg)",
                }}
              >
                {/* Cover image or emoji fallback */}
                {panel.cover_url ? (
                  <div style={{ position: "relative", width: "100%", height: 140, borderBottom: "3px solid #0a0a0a" }}>
                    <Image
                      src={panel.cover_url}
                      alt={panel.title}
                      fill
                      style={{ objectFit: "cover" }}
                      sizes="200px"
                    />
                    {/* Publisher overlay */}
                    <div style={{ position: "absolute", top: 8, left: 8, zIndex: 2 }}>
                      <span style={{
                        display: "inline-block",
                        backgroundColor: panel.color,
                        color: "white",
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "0.6rem",
                        padding: "2px 8px",
                        border: "1.5px solid #0a0a0a",
                        letterSpacing: "0.1em",
                      }}>{panel.publisher}</span>
                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: panel.color, height: 100, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "3px solid #0a0a0a" }}>
                    <span style={{ fontSize: "2.5rem" }}>{panel.emoji}</span>
                  </div>
                )}
                <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
                  {!panel.cover_url && (
                    <span style={{ display: "inline-block", backgroundColor: panel.color, color: "white", fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.6rem", padding: "2px 8px", border: "1.5px solid #0a0a0a", letterSpacing: "0.1em", width: "fit-content" }}>{panel.publisher}</span>
                  )}
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.82rem", letterSpacing: "0.05em", lineHeight: 1.2, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>
                    {panel.title}
                  </div>
                  <div style={{ fontSize: "0.65rem" }}>{panel.stars}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div
        style={{
          backgroundColor: "#0a0a0a",
          borderTop: "3px solid #0a0a0a",
          borderBottom: "3px solid #0a0a0a",
          padding: "14px 0",
          overflow: "hidden",
        }}
      >
        <div className="marquee-container">
          <div className="marquee-track">
            <span
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.1rem",
                letterSpacing: "0.2em",
                color: "white",
              }}
            >
              {MARQUEE_TEXT}
              {MARQUEE_TEXT}
            </span>
          </div>
        </div>
      </div>

      {/* TRENDING */}
      <section className="home-sec" style={{ padding: "80px 20px", maxWidth: 1280, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 40,
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.85rem",
                letterSpacing: "0.3em",
                color: "#e8170f",
                marginBottom: 4,
              }}
            >
              THIS WEEK
            </div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                letterSpacing: "0.05em",
                color: "#0a0a0a",
                margin: 0,
                lineHeight: 0.9,
              }}
            >
              TRENDING NOW
            </h2>
            <div style={{ width: 80, height: 4, backgroundColor: "#e8170f", marginTop: 8 }} />
          </div>
          <Link
            href="/trending"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "0.9rem",
              letterSpacing: "0.1em",
              color: "#0a0a0a",
              textDecoration: "none",
              border: "2px solid #0a0a0a",
              padding: "6px 16px",
              boxShadow: "3px 3px 0px #0a0a0a",
            }}
          >
            SEE ALL →
          </Link>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 24 }}
          className="trending-grid"
        >
          {trendingComics.map((comic) => (
            <ComicCard key={comic.id} comic={comic} size="lg" showRank />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        className="home-sec"
        style={{
          backgroundColor: "#0a0a0a",
          padding: "80px 20px",
          borderTop: "4px solid #ffd600",
          borderBottom: "4px solid #ffd600",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              letterSpacing: "0.05em",
              color: "white",
              textAlign: "center",
              marginBottom: 48,
            }}
          >
            HOW IT WORKS
          </h2>

          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}
            className="how-grid"
          >
            {[
              {
                num: "01",
                title: "DISCOVER",
                emoji: "🔍",
                desc: "Browse thousands of comics across Marvel, DC, Manga, Indie, and SA Local titles. Use filters to find exactly what you want.",
                color: "#ffd600",
              },
              {
                num: "02",
                title: "RATE",
                emoji: "⭐",
                desc: "Give half-star ratings from 0.5 to 5 stars. Write reviews, mark spoilers, and keep a record of everything you've read.",
                color: "#e8170f",
              },
              {
                num: "03",
                title: "CONNECT",
                emoji: "🤝",
                desc: "Follow other South African readers, see what they're loving, and discover hidden gems through community recommendations.",
                color: "#0057d9",
              },
            ].map((step) => (
              <div
                key={step.num}
                style={{
                  backgroundColor: "white",
                  border: "3px solid #0a0a0a",
                  boxShadow: `6px 6px 0px ${step.color}`,
                  padding: "32px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: -10,
                    right: 10,
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "6rem",
                    color: step.color,
                    opacity: 0.15,
                    lineHeight: 1,
                    pointerEvents: "none",
                    userSelect: "none",
                  }}
                >
                  {step.num}
                </div>
                <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>{step.emoji}</div>
                <h3
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.8rem",
                    letterSpacing: "0.08em",
                    color: "#0a0a0a",
                    margin: "0 0 12px",
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.95rem", lineHeight: 1.6, color: "#444", margin: 0 }}>
                  {step.desc}
                </p>
                <div style={{ marginTop: 20, height: 4, backgroundColor: step.color, width: 60 }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="home-sec" style={{ backgroundColor: "#0a0a0a", padding: "80px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.85rem",
                letterSpacing: "0.3em",
                color: "#ffd600",
                marginBottom: 8,
              }}
            >
              CHOOSE YOUR PLAN
            </div>
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(2.5rem, 6vw, 4rem)",
                letterSpacing: "0.05em",
                color: "white",
                margin: "0 0 12px",
              }}
            >
              CHOOSE YOUR PANEL
            </h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#aaa", fontSize: "1rem" }}>
              All plans billed in South African Rand (ZAR). Cancel anytime.
            </p>
          </div>

          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, alignItems: "start" }}
            className="pricing-grid"
          >
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={tier.featured ? "pricing-card featured-card" : "pricing-card"}
                style={{
                  backgroundColor: tier.featured ? "#e8170f" : "white",
                  border: `3px solid ${tier.featured ? "#ffd600" : "#0a0a0a"}`,
                  boxShadow: tier.featured ? "8px 8px 0px #ffd600" : "5px 5px 0px #555",
                  padding: "32px",
                  position: "relative",
                  transform: tier.featured ? "scale(1.05)" : "scale(1)",
                  zIndex: tier.featured ? 2 : 1,
                }}
              >
                {tier.featured && (
                  <div
                    style={{
                      position: "absolute",
                      top: -16,
                      left: "50%",
                      transform: "translateX(-50%)",
                      backgroundColor: "#ffd600",
                      color: "#0a0a0a",
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "0.75rem",
                      letterSpacing: "0.15em",
                      padding: "4px 16px",
                      border: "2px solid #0a0a0a",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ⚡ MOST POPULAR
                  </div>
                )}
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.5rem",
                    letterSpacing: "0.1em",
                    color: tier.featured ? "white" : "#0a0a0a",
                    marginBottom: 8,
                  }}
                >
                  {tier.name}
                </div>
                <div style={{ marginBottom: 24 }}>
                  <span
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "3rem",
                      color: tier.featured ? "white" : "#0a0a0a",
                      lineHeight: 1,
                    }}
                  >
                    R{tier.price}
                  </span>
                  <span
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: "0.9rem",
                      color: tier.featured ? "rgba(255,255,255,0.7)" : "#666",
                      marginLeft: 4,
                    }}
                  >
                    /{tier.period}
                  </span>
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 28px", display: "flex", flexDirection: "column", gap: 10 }}>
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: "0.9rem",
                        color: tier.featured ? "white" : "#333",
                      }}
                    >
                      <span style={{ flexShrink: 0, marginTop: 1 }}>{tier.featured ? "✦" : "✓"}</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  style={{
                    display: "block",
                    textAlign: "center",
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.05rem",
                    letterSpacing: "0.1em",
                    padding: "12px 24px",
                    backgroundColor: tier.featured ? "white" : "#0a0a0a",
                    color: tier.featured ? "#e8170f" : "white",
                    border: `3px solid ${tier.featured ? "white" : "#0a0a0a"}`,
                    boxShadow: tier.featured ? "4px 4px 0px rgba(255,255,255,0.4)" : "4px 4px 0px #ffd600",
                    textDecoration: "none",
                  }}
                >
                  GET STARTED →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY */}
      <section className="home-sec" style={{ padding: "80px 20px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <h2
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              letterSpacing: "0.05em",
              color: "#0a0a0a",
              margin: "0 0 12px",
            }}
          >
            JOIN THE COMMUNITY
          </h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#555", fontSize: "1.05rem" }}>
            Thousands of South African readers are already tracking their shelves
          </p>
        </div>

        {/* Stats */}
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginBottom: 52 }}
          className="stats-grid"
        >
          {[
            { num: "10,000+", label: "Comics Tracked", emoji: "📚" },
            { num: "50,000+", label: "Ratings Given", emoji: "⭐" },
            { num: "5,000+", label: "SA Readers", emoji: "🇿🇦" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                backgroundColor: "white",
                border: "3px solid #0a0a0a",
                boxShadow: "5px 5px 0px #0a0a0a",
                padding: "28px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>{stat.emoji}</div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2.5rem",
                  letterSpacing: "0.05em",
                  color: "#e8170f",
                  lineHeight: 1,
                }}
              >
                {stat.num}
              </div>
              <div
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.9rem",
                  color: "#555",
                  fontWeight: 600,
                  marginTop: 4,
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Reviews */}
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}
          className="reviews-grid"
        >
          {FAKE_REVIEWS.map((review) => (
            <ReviewCard key={review.id} rating={review as any} rotated />
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ backgroundColor: "#0a0a0a", borderTop: "4px solid #ffd600", padding: "60px 20px 40px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div
            style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 40 }}
            className="footer-grid"
          >
            {/* Brand */}
            <div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "2rem",
                  letterSpacing: "0.1em",
                  color: "#ffd600",
                  border: "2px solid #ffd600",
                  padding: "4px 16px",
                  display: "inline-block",
                  boxShadow: "4px 4px 0px #ffd600",
                  marginBottom: 16,
                }}
              >
                PANEL<span style={{ color: "#e8170f" }}>PASS</span>
              </div>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  color: "#aaa",
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                  maxWidth: 280,
                }}
              >
                The ultimate comic book discovery platform, built for South African readers.
              </p>
            </div>

            {/* Discover */}
            <div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.15em",
                  color: "#ffd600",
                  marginBottom: 16,
                  borderBottom: "2px solid #333",
                  paddingBottom: 8,
                }}
              >
                DISCOVER
              </div>
              {["Trending", "New Releases", "SA Local", "Manga", "All Comics"].map((label) => (
                <Link
                  key={label}
                  href="/discover"
                  style={{
                    display: "block",
                    fontFamily: "'DM Sans', sans-serif",
                    color: "#aaa",
                    fontSize: "0.9rem",
                    textDecoration: "none",
                    marginBottom: 8,
                  }}
                >
                  {label}
                </Link>
              ))}
            </div>

            {/* Account */}
            <div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.15em",
                  color: "#ffd600",
                  marginBottom: 16,
                  borderBottom: "2px solid #333",
                  paddingBottom: 8,
                }}
              >
                ACCOUNT
              </div>
              {[
                { label: "Sign Up", href: "/signup" },
                { label: "Log In", href: "/login" },
                { label: "Pricing", href: "/#pricing" },
                { label: "About", href: "/" },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  style={{
                    display: "block",
                    fontFamily: "'DM Sans', sans-serif",
                    color: "#aaa",
                    fontSize: "0.9rem",
                    textDecoration: "none",
                    marginBottom: 8,
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* SA Local */}
            <div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.15em",
                  color: "#ffd600",
                  marginBottom: 16,
                  borderBottom: "2px solid #333",
                  paddingBottom: 8,
                }}
              >
                SA LOCAL
              </div>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  color: "#aaa",
                  fontSize: "0.85rem",
                  lineHeight: 1.6,
                  marginBottom: 12,
                }}
              >
                Made with ❤️ in South Africa
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["🇿🇦 Kwezi", "Moliseng", "Supa Strikas"].map((t) => (
                  <span
                    key={t}
                    style={{
                      backgroundColor: "#22c55e",
                      color: "white",
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "0.65rem",
                      padding: "2px 8px",
                      border: "1.5px solid #22c55e",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: "2px solid #333",
              paddingTop: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#666", fontSize: "0.8rem", margin: 0 }}>
              © {new Date().getFullYear()} PanelPass. Created by Loyiso Mlandu. All rights reserved.
            </p>
            <p
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                color: "#ffd600",
                fontSize: "0.75rem",
                letterSpacing: "0.15em",
                margin: 0,
              }}
            >
              🇿🇦 PROUDLY SOUTH AFRICAN
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        /* ── Tablet (≤ 768px) ─────────────────────────── */
        @media (max-width: 768px) {
          /* Reduce section vertical padding */
          .home-sec { padding-top: 48px !important; padding-bottom: 48px !important; padding-left: 16px !important; padding-right: 16px !important; }
          .hero-sec  { padding-top: 36px !important; padding-bottom: 48px !important; }

          /* Hero: stack left/right */
          .hero-grid { grid-template-columns: 1fr !important; gap: 32px !important; }

          /* Hero panels: keep 2x2 but no rotation (causes overflow) */
          .hero-panel-card { transform: none !important; }

          /* Trending: 3 cols */
          .trending-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 14px !important; }

          /* How it works: single col */
          .how-grid { grid-template-columns: 1fr !important; gap: 16px !important; }

          /* Pricing: single col, no scale on featured */
          .pricing-grid { grid-template-columns: 1fr !important; gap: 20px !important; align-items: stretch !important; }
          .featured-card { transform: none !important; }

          /* Stats: 3 cols still fine at tablet */
          .stats-grid { grid-template-columns: repeat(3, 1fr) !important; }

          /* Reviews: single col */
          .reviews-grid { grid-template-columns: 1fr !important; }

          /* Footer */
          .footer-grid { grid-template-columns: 1fr 1fr !important; gap: 28px !important; }
        }

        /* ── Mobile (≤ 480px) ─────────────────────────── */
        @media (max-width: 480px) {
          .home-sec { padding-top: 36px !important; padding-bottom: 36px !important; padding-left: 14px !important; padding-right: 14px !important; }
          .hero-sec  { padding-top: 24px !important; padding-bottom: 36px !important; }

          /* Trending: 2 cols */
          .trending-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }

          /* Stats: 1 col */
          .stats-grid { grid-template-columns: 1fr !important; gap: 12px !important; }

          /* Footer: 1 col */
          .footer-grid { grid-template-columns: 1fr !important; gap: 20px !important; }

          /* Shrink how-it-works card padding */
          .how-grid > div { padding: 20px !important; }

          /* Pricing cards less padding */
          .pricing-card { padding: 24px !important; }
        }
      `}</style>
    </div>
  );
}
