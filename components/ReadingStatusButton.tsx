"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ReadingStatus } from "@/lib/types";

interface ReadingStatusButtonProps {
  comicId: string;
  initialStatus?: ReadingStatus | null;
  onStatusChange?: (status: ReadingStatus | null) => void;
}

const STATUS_OPTIONS: { value: ReadingStatus; label: string; emoji: string; color: string }[] = [
  { value: "want_to_read", label: "Want to Read", emoji: "📚", color: "#0057d9" },
  { value: "currently_reading", label: "Currently Reading", emoji: "📖", color: "#22c55e" },
  { value: "read", label: "Read", emoji: "✅", color: "#0a0a0a" },
  { value: "dropped", label: "Dropped", emoji: "❌", color: "#e8170f" },
];

export default function ReadingStatusButton({
  comicId,
  initialStatus = null,
  onStatusChange,
}: ReadingStatusButtonProps) {
  const [status, setStatus] = useState<ReadingStatus | null>(initialStatus);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentOption = STATUS_OPTIONS.find((o) => o.value === status);

  async function handleSelect(newStatus: ReadingStatus) {
    setLoading(true);
    setOpen(false);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      setLoading(false);
      return;
    }

    try {
      if (status === newStatus) {
        // Remove from reading list
        await supabase
          .from("reading_list")
          .delete()
          .eq("user_id", user.id)
          .eq("comic_id", comicId);
        setStatus(null);
        onStatusChange?.(null);
      } else {
        const { error } = await supabase
          .from("reading_list")
          .upsert(
            { user_id: user.id, comic_id: comicId, status: newStatus },
            { onConflict: "user_id,comic_id" }
          );

        if (!error) {
          setStatus(newStatus);
          onStatusChange?.(newStatus);
        }
      }
    } catch (err) {
      console.error("Failed to update reading status:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div ref={dropdownRef} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "1rem",
          letterSpacing: "0.08em",
          padding: "10px 20px",
          border: "3px solid #0a0a0a",
          boxShadow: "4px 4px 0px #0a0a0a",
          backgroundColor: currentOption ? currentOption.color : "#ffd600",
          color: currentOption && currentOption.color !== "#ffd600" ? "white" : "#0a0a0a",
          cursor: loading ? "wait" : "pointer",
          transition: "transform 0.1s, box-shadow 0.1s",
          minWidth: 180,
          justifyContent: "space-between",
        }}
        onMouseEnter={(e) => {
          if (!loading) {
            (e.currentTarget as HTMLButtonElement).style.transform = "translate(-2px, -2px)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "6px 6px 0px #0a0a0a";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "translate(0, 0)";
          (e.currentTarget as HTMLButtonElement).style.boxShadow = "4px 4px 0px #0a0a0a";
        }}
      >
        <span>
          {loading ? "..." : currentOption
            ? `${currentOption.emoji} ${currentOption.label}`
            : "📚 Add to List"}
        </span>
        <span style={{ fontSize: "0.7rem" }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            backgroundColor: "white",
            border: "3px solid #0a0a0a",
            boxShadow: "5px 5px 0px #0a0a0a",
            zIndex: 100,
            overflow: "hidden",
          }}
        >
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "10px 16px",
                border: "none",
                borderBottom: "2px solid #0a0a0a",
                background: status === option.value ? "#f5f0e8" : "white",
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                fontWeight: status === option.value ? 700 : 400,
                textAlign: "left",
                transition: "background 0.1s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#f5f0e8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  status === option.value ? "#f5f0e8" : "white";
              }}
            >
              <span>{option.emoji}</span>
              <span>{option.label}</span>
              {status === option.value && <span style={{ marginLeft: "auto" }}>✓</span>}
            </button>
          ))}
          {status && (
            <button
              onClick={() => handleSelect(status)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "10px 16px",
                border: "none",
                background: "#fff0f0",
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                color: "#e8170f",
                textAlign: "left",
              }}
            >
              <span>🗑️</span>
              <span>Remove from list</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
