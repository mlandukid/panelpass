"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Comic } from "@/lib/types";

interface SearchResult {
  id: string;
  title: string;
  issue_number?: string | null;
  cover_url?: string | null;
  publisher_name?: string;
  avg_rating?: number;
  series_name?: string | null;
}

interface SearchBarProps {
  placeholder?: string;
  onClose?: () => void;
  autoFocus?: boolean;
}

export default function SearchBar({
  placeholder = "Search comics, series, publishers...",
  onClose,
  autoFocus = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/comics/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
      setOpen(true);
      setSelectedIndex(-1);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(val), 350);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      const result = results[selectedIndex];
      window.location.href = `/comic/${result.id}`;
      setOpen(false);
    } else if (e.key === "Escape") {
      setOpen(false);
      onClose?.();
    }
  }

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <div style={{ position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && results.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className="input-comic"
          style={{
            paddingLeft: 44,
            paddingRight: query ? 40 : 16,
          }}
          aria-label="Search comics"
          aria-autocomplete="list"
          aria-expanded={open}
        />
        {/* Search icon */}
        <div
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: "#666",
            pointerEvents: "none",
          }}
        >
          🔍
        </div>
        {/* Clear button */}
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem",
              color: "#666",
              padding: 0,
              lineHeight: 1,
            }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            backgroundColor: "white",
            border: "3px solid #0a0a0a",
            boxShadow: "6px 6px 0px #0a0a0a",
            zIndex: 200,
            maxHeight: 400,
            overflowY: "auto",
          }}
          role="listbox"
        >
          {loading && (
            <div
              style={{
                padding: "16px",
                textAlign: "center",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                color: "#666",
              }}
            >
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && query.length >= 2 && (
            <div
              style={{
                padding: "16px",
                textAlign: "center",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                color: "#666",
              }}
            >
              No results for &quot;{query}&quot;
            </div>
          )}

          {!loading &&
            results.map((result, index) => (
              <Link
                key={result.id}
                href={`/comic/${result.id}`}
                onClick={() => setOpen(false)}
                style={{ textDecoration: "none" }}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 14px",
                    borderBottom: "1px solid #e8e2d8",
                    backgroundColor: index === selectedIndex ? "#f5f0e8" : "white",
                    transition: "background 0.1s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = "#f5f0e8";
                    setSelectedIndex(index);
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor =
                      index === selectedIndex ? "#f5f0e8" : "white";
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    style={{
                      width: 40,
                      height: 56,
                      border: "2px solid #0a0a0a",
                      overflow: "hidden",
                      flexShrink: 0,
                      backgroundColor: "#f5f0e8",
                      position: "relative",
                    }}
                  >
                    {result.cover_url ? (
                      <Image
                        src={result.cover_url}
                        alt={result.title}
                        fill
                        style={{ objectFit: "cover" }}
                        sizes="40px"
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "#0057d9",
                          color: "white",
                          fontSize: "1.2rem",
                        }}
                      >
                        📖
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "0.95rem",
                        letterSpacing: "0.05em",
                        color: "#0a0a0a",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {result.title}
                      {result.issue_number && ` #${result.issue_number}`}
                    </div>
                    <div
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: "0.75rem",
                        color: "#666",
                      }}
                    >
                      {result.series_name || result.publisher_name}
                      {result.avg_rating
                        ? ` · ⭐ ${result.avg_rating.toFixed(1)}`
                        : ""}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
