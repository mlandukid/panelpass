"use client";

interface PublisherBadgeProps {
  publisher: string;
  size?: "sm" | "md";
}

interface PublisherConfig {
  bg: string;
  text: string;
  label: string;
  emoji?: string;
}

const PUBLISHER_MAP: Record<string, PublisherConfig> = {
  marvel: { bg: "#e8170f", text: "#ffffff", label: "Marvel" },
  dc: { bg: "#0057d9", text: "#ffffff", label: "DC Comics" },
  image: { bg: "#ffd600", text: "#0a0a0a", label: "Image" },
  "dark horse": { bg: "#0a0a0a", text: "#ffffff", label: "Dark Horse" },
  "boom! studios": { bg: "#ff6b00", text: "#ffffff", label: "BOOM! Studios" },
  idw: { bg: "#5b21b6", text: "#ffffff", label: "IDW" },
  valiant: { bg: "#1e40af", text: "#ffffff", label: "Valiant" },
  manga: { bg: "#7c3aed", text: "#ffffff", label: "Manga", emoji: "🇯🇵" },
  "sa local": { bg: "#22c55e", text: "#ffffff", label: "SA Local", emoji: "🇿🇦" },
  local: { bg: "#22c55e", text: "#ffffff", label: "SA Local", emoji: "🇿🇦" },
  indie: { bg: "#f97316", text: "#ffffff", label: "Indie" },
};

function getPublisherConfig(publisher: string): PublisherConfig {
  const key = publisher.toLowerCase().trim();
  return PUBLISHER_MAP[key] || { bg: "#6b7280", text: "#ffffff", label: publisher };
}

export default function PublisherBadge({ publisher, size = "md" }: PublisherBadgeProps) {
  const config = getPublisherConfig(publisher);
  const isSmall = size === "sm";

  return (
    <span
      style={{
        backgroundColor: config.bg,
        color: config.text,
        border: "2px solid #0a0a0a",
        boxShadow: "2px 2px 0px #0a0a0a",
        display: "inline-flex",
        alignItems: "center",
        gap: "3px",
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: isSmall ? "0.65rem" : "0.75rem",
        letterSpacing: "0.1em",
        padding: isSmall ? "2px 6px" : "3px 10px",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        lineHeight: 1,
      }}
    >
      {config.emoji && <span>{config.emoji}</span>}
      {config.label}
    </span>
  );
}
