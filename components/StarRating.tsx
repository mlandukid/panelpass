"use client";

import { useState } from "react";

interface StarRatingProps {
  value?: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

const STAR_LABELS: Record<number, string> = {
  0.5: "Awful",
  1: "Bad",
  1.5: "Poor",
  2: "Fair",
  2.5: "Average",
  3: "Good",
  3.5: "Very Good",
  4: "Great",
  4.5: "Excellent",
  5: "Masterpiece",
};

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = "md",
  showLabel = false,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number>(0);

  const sizeMap = {
    sm: 14,
    md: 20,
    lg: 28,
  };

  const starSize = sizeMap[size];
  const activeRating = readOnly ? value : hovered || value;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>, starIndex: number) {
    if (readOnly) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const halfPoint = rect.width / 2;
    const rating = x < halfPoint ? starIndex - 0.5 : starIndex;
    setHovered(rating);
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>, starIndex: number) {
    if (readOnly || !onChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const halfPoint = rect.width / 2;
    const rating = x < halfPoint ? starIndex - 0.5 : starIndex;
    onChange(rating);
  }

  function renderStar(index: number) {
    const starValue = index + 1;
    const filled = activeRating >= starValue;
    const halfFilled = !filled && activeRating >= starValue - 0.5;

    return (
      <div
        key={index}
        style={{
          width: starSize,
          height: starSize,
          cursor: readOnly ? "default" : "pointer",
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onMouseMove={(e) => handleMouseMove(e, starValue)}
        onClick={(e) => handleClick(e, starValue)}
      >
        {/* Background star */}
        <svg
          width={starSize}
          height={starSize}
          viewBox="0 0 24 24"
          style={{ position: "absolute" }}
        >
          <polygon
            points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
            fill="#e8e2d8"
            stroke="#0a0a0a"
            strokeWidth="1.5"
          />
        </svg>

        {/* Half fill */}
        {halfFilled && (
          <svg
            width={starSize}
            height={starSize}
            viewBox="0 0 24 24"
            style={{ position: "absolute" }}
          >
            <defs>
              <clipPath id={`half-${index}`}>
                <rect x="0" y="0" width="12" height="24" />
              </clipPath>
            </defs>
            <polygon
              points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              fill="#e8170f"
              stroke="#0a0a0a"
              strokeWidth="1.5"
              clipPath={`url(#half-${index})`}
            />
          </svg>
        )}

        {/* Full fill */}
        {filled && (
          <svg
            width={starSize}
            height={starSize}
            viewBox="0 0 24 24"
            style={{ position: "absolute" }}
          >
            <polygon
              points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              fill="#e8170f"
              stroke="#0a0a0a"
              strokeWidth="1.5"
            />
          </svg>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <div
        style={{ display: "inline-flex", gap: 2 }}
        onMouseLeave={() => !readOnly && setHovered(0)}
        role={readOnly ? "img" : "group"}
        aria-label={`Rating: ${value} out of 5 stars`}
      >
        {[0, 1, 2, 3, 4].map((index) => renderStar(index))}
      </div>
      {showLabel && !readOnly && hovered > 0 && (
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.75rem",
            color: "#0a0a0a",
            fontWeight: 600,
          }}
        >
          {STAR_LABELS[hovered] || ""}
        </span>
      )}
    </div>
  );
}
