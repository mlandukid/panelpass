"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [step, setStep] = useState<"details" | "username">("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!agreeTerms) {
      setError("Please agree to the terms to continue.");
      return;
    }
    if (!username.trim()) {
      setError("Username is required.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError("Username must be 3–20 chars, letters, numbers, and underscores only.");
      return;
    }

    setLoading(true);

    // Check username availability
    const { data: existing } = await supabase
      .from("profiles")
      .select("username")
      .eq("username", username)
      .single();

    if (existing) {
      setError("That username is already taken. Please choose another.");
      setLoading(false);
      return;
    }

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      // Upsert profile with chosen username
      await supabase
        .from("profiles")
        .upsert({ id: data.user.id, username, display_name: username }, { onConflict: "id" });
    }

    setSuccess(true);
    setLoading(false);
  }

  async function handleGoogleSignup() {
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

  if (success) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#0a0a0a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <div
          style={{
            backgroundColor: "#f5f0e8",
            border: "4px solid #22c55e",
            boxShadow: "10px 10px 0px #22c55e",
            padding: "48px",
            maxWidth: 460,
            width: "100%",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "4rem", marginBottom: 16 }}>🎉</div>
          <h2
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "2rem",
              letterSpacing: "0.08em",
              color: "#0a0a0a",
              marginBottom: 12,
            }}
          >
            WELCOME TO THE PANEL!
          </h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#555", lineHeight: 1.6, marginBottom: 24 }}>
            Check your email to confirm your account, then start building your reading list.
          </p>
          <Link
            href="/login"
            style={{
              display: "inline-block",
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1.1rem",
              letterSpacing: "0.1em",
              padding: "12px 32px",
              backgroundColor: "#0a0a0a",
              color: "#ffd600",
              border: "3px solid #0a0a0a",
              boxShadow: "5px 5px 0px #ffd600",
              textDecoration: "none",
            }}
          >
            GO TO LOGIN →
          </Link>
        </div>
      </div>
    );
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
      {/* BG decorations */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "5%",
          right: "-3%",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "8rem",
          color: "#ffd600",
          opacity: 0.06,
          letterSpacing: "0.1em",
          transform: "rotate(12deg)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        BAM!
      </div>

      {/* Signup card */}
      <div
        style={{
          backgroundColor: "#f5f0e8",
          border: "4px solid #e8170f",
          boxShadow: "10px 10px 0px #e8170f",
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
          JOIN THE PANEL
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
          Start tracking your comic book journey today 🇿🇦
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
        <form onSubmit={handleSignup}>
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
              USERNAME
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              required
              placeholder="your_username"
              className="input-comic"
              autoComplete="username"
              maxLength={20}
            />
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: "#888", marginTop: 4 }}>
              3–20 characters, letters, numbers, underscores
            </div>
          </div>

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
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Minimum 8 characters"
              className="input-comic"
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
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
              CONFIRM PASSWORD
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Repeat your password"
              className="input-comic"
              autoComplete="new-password"
            />
          </div>

          {/* Terms */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 24 }}>
            <input
              type="checkbox"
              id="terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              style={{ width: 18, height: 18, marginTop: 2, accentColor: "#e8170f", cursor: "pointer" }}
            />
            <label
              htmlFor="terms"
              style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "#444", cursor: "pointer", lineHeight: 1.4 }}
            >
              I agree to the{" "}
              <span style={{ color: "#e8170f", fontWeight: 700 }}>Terms of Service</span> and{" "}
              <span style={{ color: "#e8170f", fontWeight: 700 }}>Privacy Policy</span>
            </label>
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
              backgroundColor: "#e8170f",
              color: "white",
              border: "3px solid #0a0a0a",
              boxShadow: "5px 5px 0px #0a0a0a",
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "transform 0.1s, box-shadow 0.1s",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.currentTarget as HTMLButtonElement).style.transform = "translate(-2px, -2px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "7px 7px 0px #0a0a0a";
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "5px 5px 0px #0a0a0a";
            }}
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT 🚀"}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0" }}>
          <div style={{ flex: 1, height: 2, backgroundColor: "#0a0a0a" }} />
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.15em", color: "#666" }}>
            OR
          </span>
          <div style={{ flex: 1, height: 2, backgroundColor: "#0a0a0a" }} />
        </div>

        {/* Google */}
        <button
          onClick={handleGoogleSignup}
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
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          {googleLoading ? "Redirecting..." : "Sign up with Google"}
        </button>

        {/* Login link */}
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
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#e8170f", fontWeight: 700, textDecoration: "none" }}>
            Log in →
          </Link>
        </p>
      </div>
    </div>
  );
}
