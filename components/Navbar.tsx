"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{ username: string; avatar_url: string | null } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        supabase
          .from("profiles")
          .select("username, avatar_url")
          .eq("id", user.id)
          .single()
          .then(({ data }) => setProfile(data));
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        supabase
          .from("profiles")
          .select("username, avatar_url")
          .eq("id", session.user.id)
          .single()
          .then(({ data }) => setProfile(data));
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/discover", label: "Discover" },
    { href: "/trending", label: "Trending" },
  ];

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 500,
          backgroundColor: scrolled ? "#0a0a0a" : "#0a0a0a",
          borderBottom: "3px solid #0a0a0a",
          boxShadow: scrolled ? "0 4px 0 #ffd600" : "0 4px 0 #ffd600",
          transition: "all 0.2s ease",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 20px",
            height: 64,
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", flexShrink: 0 }}>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.6rem",
                letterSpacing: "0.1em",
                color: "#ffd600",
                border: "2px solid #ffd600",
                padding: "2px 12px",
                boxShadow: "3px 3px 0px #ffd600",
                backgroundColor: "transparent",
                lineHeight: 1.2,
                userSelect: "none",
              }}
            >
              PANEL<span style={{ color: "#e8170f" }}>PASS</span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div
            style={{
              display: "flex",
              gap: 4,
              alignItems: "center",
            }}
            className="desktop-nav"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.08em",
                  color: pathname === link.href ? "#ffd600" : "#f5f0e8",
                  textDecoration: "none",
                  padding: "6px 12px",
                  borderBottom: pathname === link.href ? "3px solid #ffd600" : "3px solid transparent",
                  transition: "color 0.15s, border-color 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (pathname !== link.href) {
                    (e.currentTarget as HTMLAnchorElement).style.color = "#ffd600";
                  }
                }}
                onMouseLeave={(e) => {
                  if (pathname !== link.href) {
                    (e.currentTarget as HTMLAnchorElement).style.color = "#f5f0e8";
                  }
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search bar — desktop */}
          <div style={{ flex: 1, maxWidth: 320 }} className="desktop-search">
            <SearchBar placeholder="Search comics..." />
          </div>

          {/* Right side */}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }} className="desktop-auth">
            {/* Search icon — mobile */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "1.3rem",
                color: "#f5f0e8",
                padding: 4,
              }}
              className="mobile-search-btn"
              aria-label="Toggle search"
            >
              🔍
            </button>

            {user ? (
              <>
                <Link
                  href={`/profile/${profile?.username || "me"}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    textDecoration: "none",
                  }}
                  className="desktop-profile"
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      border: "2px solid #ffd600",
                      backgroundColor: "#ffd600",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.username}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <span
                        style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: "0.9rem",
                          color: "#0a0a0a",
                        }}
                      >
                        {(profile?.username || "U").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "0.9rem",
                      color: "#f5f0e8",
                      letterSpacing: "0.05em",
                    }}
                    className="username-label"
                  >
                    {profile?.username}
                  </span>
                </Link>
                <button
                  onClick={handleSignOut}
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.85rem",
                    letterSpacing: "0.08em",
                    color: "#f5f0e8",
                    background: "none",
                    border: "1px solid #555",
                    padding: "5px 12px",
                    cursor: "pointer",
                    transition: "all 0.1s",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#e8170f";
                    (e.currentTarget as HTMLButtonElement).style.color = "#e8170f";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#555";
                    (e.currentTarget as HTMLButtonElement).style.color = "#f5f0e8";
                  }}
                  className="desktop-signout"
                >
                  SIGN OUT
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.95rem",
                    letterSpacing: "0.08em",
                    color: "#f5f0e8",
                    textDecoration: "none",
                    padding: "6px 12px",
                    transition: "color 0.15s",
                  }}
                  className="desktop-login"
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#ffd600"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#f5f0e8"; }}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "0.95rem",
                    letterSpacing: "0.08em",
                    color: "#0a0a0a",
                    textDecoration: "none",
                    padding: "6px 16px",
                    backgroundColor: "#ffd600",
                    border: "2px solid #ffd600",
                    boxShadow: "3px 3px 0px #ffd600",
                    transition: "all 0.1s",
                  }}
                  className="desktop-signup"
                >
                  Start Reading
                </Link>
              </>
            )}

            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "none",
                flexDirection: "column",
                gap: 4,
                padding: 4,
              }}
              className="hamburger-btn"
              aria-label="Toggle mobile menu"
            >
              <span style={{ display: "block", width: 22, height: 2.5, backgroundColor: "#f5f0e8" }} />
              <span style={{ display: "block", width: 22, height: 2.5, backgroundColor: "#f5f0e8" }} />
              <span style={{ display: "block", width: 22, height: 2.5, backgroundColor: "#f5f0e8" }} />
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        {searchOpen && (
          <div
            style={{
              borderTop: "2px solid #333",
              padding: "12px 20px",
              backgroundColor: "#0a0a0a",
            }}
          >
            <SearchBar
              placeholder="Search comics..."
              autoFocus
              onClose={() => setSearchOpen(false)}
            />
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            style={{
              backgroundColor: "#111",
              borderTop: "2px solid #333",
              padding: "16px 20px",
            }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "1.3rem",
                  letterSpacing: "0.1em",
                  color: pathname === link.href ? "#ffd600" : "#f5f0e8",
                  textDecoration: "none",
                  padding: "10px 0",
                  borderBottom: "1px solid #333",
                }}
              >
                {link.label}
              </Link>
            ))}
            <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
              {user ? (
                <button
                  onClick={handleSignOut}
                  className="btn-comic"
                  style={{ flex: 1, backgroundColor: "#e8170f", color: "white" }}
                >
                  SIGN OUT
                </button>
              ) : (
                <>
                  <Link href="/login" className="btn-comic btn-comic-white" style={{ flex: 1, textAlign: "center" }} onClick={() => setMobileOpen(false)}>
                    LOGIN
                  </Link>
                  <Link href="/signup" className="btn-comic" style={{ flex: 1, textAlign: "center" }} onClick={() => setMobileOpen(false)}>
                    SIGN UP
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Navbar spacer */}
      <div style={{ height: 64 }} />

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .desktop-search { display: none !important; }
          .desktop-auth { gap: 8px !important; }
          .hamburger-btn { display: flex !important; }
          .desktop-login, .desktop-signup, .desktop-signout, .desktop-profile { display: none !important; }
          .username-label { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-search-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}
