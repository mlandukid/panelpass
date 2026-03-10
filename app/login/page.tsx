"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0a0a0a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Halftone background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          pointerEvents: "none",
        }}
      />

      {/* Decorative POW text */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "-2%",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "8rem",
          color: "#ffd600",
          opacity: 0.08,
          letterSpacing: "0.1em",
          transform: "rotate(-15deg)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        POW!
      </div>
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "-2%",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "6rem",
          color: "#e8170f",
          opacity: 0.08,
          letterSpacing: "0.1em",
          transform: "rotate(10deg)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        ZAP!
      </div>

      {/* Login card */}
      <div
        style={{
          backgroundColor: "#f5f0e8",
          border: "4px solid #ffd600",
          boxShadow: "10px 10px 0px #ffd600",
          padding: "48px",
          width: "100%",
          maxWidth: 460,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ textDecoration: "none", display: "block", marginBottom: 32, textAlign: "center" }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "2.2rem",
              letterSpacing: "0.1em",
              color: "#0a0a0a",
              display: "inline-block",
              border: "3px solid #0a0a0a",
              padding: "4px 20px",
              boxShadow: "4px 4px 0px #0a0a0a",
            }}
          >
            PANEL<span style={{ color: "#e8170f" }}>PASS</span>
          </div>
        </Link>

        <h1
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "2.2rem",
            letterSpacing: "0.08em",
            color: "#0a0a0a",
            margin: "0 0 8px",
            textAlign: "center",
          }}
        >
          WELCOME BACK, READER
        </h1>
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            color: "#666",
            textAlign: "center",
            marginBottom: 32,
            fontSize: "0.9rem",
          }}
        >
          Sign in to access your reading list and ratings
        </p>

        {/* Error */}
        {error && (
          <div
            style={{
              backgroundColor: "#fff0f0",
              border: "2px solid #e8170f",
              padding: "10px 14px",
              marginBottom: 20,
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.85rem",
              color: "#e8170f",
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.85rem",
                letterSpacing: "0.1em",
                color: "#0a0a0a",
                marginBottom: 6,
              }}
            >
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="input-comic"
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label
              style={{
                display: "block",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.85rem",
                letterSpacing: "0.1em",
                color: "#0a0a0a",
                marginBottom: 6,
              }}
            >
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Your password"
              className="input-comic"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1.2rem",
              letterSpacing: "0.1em",
              padding: "14px",
              backgroundColor: "#0a0a0a",
              color: "#ffd600",
              border: "3px solid #0a0a0a",
              boxShadow: "5px 5px 0px #ffd600",
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "transform 0.1s, box-shadow 0.1s",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.currentTarget as HTMLButtonElement).style.transform = "translate(-2px, -2px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "7px 7px 0px #ffd600";
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "5px 5px 0px #ffd600";
            }}
          >
            {loading ? "LOGGING IN..." : "LOG IN"}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "24px 0",
          }}
        >
          <div style={{ flex: 1, height: 2, backgroundColor: "#0a0a0a" }} />
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.15em", color: "#666" }}>
            OR
          </span>
          <div style={{ flex: 1, height: 2, backgroundColor: "#0a0a0a" }} />
        </div>

        {/* Google */}
        <button
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.95rem",
            fontWeight: 600,
            padding: "12px",
            backgroundColor: "white",
            color: "#0a0a0a",
            border: "3px solid #0a0a0a",
            boxShadow: "4px 4px 0px #0a0a0a",
            cursor: googleLoading ? "wait" : "pointer",
            opacity: googleLoading ? 0.7 : 1,
            transition: "transform 0.1s, box-shadow 0.1s",
          }}
          onMouseEnter={(e) => {
            if (!googleLoading) {
              (e.currentTarget as HTMLButtonElement).style.transform = "translate(-2px, -2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "6px 6px 0px #0a0a0a";
            }
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "4px 4px 0px #0a0a0a";
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          {googleLoading ? "Redirecting..." : "Continue with Google"}
        </button>

        {/* Sign up link */}
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.9rem",
            color: "#555",
            textAlign: "center",
            marginTop: 24,
            marginBottom: 0,
          }}
        >
          No account yet?{" "}
          <Link
            href="/signup"
            style={{
              color: "#e8170f",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Join the Panel →
          </Link>
        </p>
      </div>
    </div>
  );
}
