// ─── Single source of truth for the visual language ───
// Tweak these and the whole site updates.

export const COLORS = {
  bg: "#06060e",
  bgElev: "#0a0a16",
  card: "rgba(12,12,24,0.85)",
  cyan: "#00e5ff",
  magenta: "#ff2d95",
  purple: "#a855f7",
  green: "#34d399",
  amber: "#fbbf24",
  text: "#d4d4e8",
  dim: "#5a5a7a",
  border: "rgba(0,229,255,0.12)",
};

export const FONTS = {
  body: "'Inter', system-ui, -apple-system, sans-serif",
  mono: "'JetBrains Mono', monospace",
};

// Reusable gradient (cyan → magenta) used across headings, bars, logo.
export const GRADIENT = `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`;

// Helper: apply the brand gradient to text.
export const gradientText = {
  background: GRADIENT,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};
