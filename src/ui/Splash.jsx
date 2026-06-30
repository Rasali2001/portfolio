import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { COLORS, FONTS, GRADIENT, gradientText } from "../theme";

// Splash / loading screen. Covers the initial asset load (planet textures stream
// in through drei's loader → useProgress) so the visitor never sees a half-built
// scene. Shows the brand + a real progress bar, sits for a brief minimum, then
// crossfades away to reveal the space flight already rendered underneath.
const MIN_MS = 1600;

export default function Splash({ onDone }) {
  const { progress, active } = useProgress();
  const [minPassed, setMinPassed] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinPassed(true), MIN_MS);
    return () => clearTimeout(t);
  }, []);

  // ready once the minimum time has passed and loading has settled at 100%
  const ready = minPassed && progress >= 100 && !active;
  useEffect(() => {
    if (!ready) return;
    setLeaving(true);
    const t = setTimeout(onDone, 900); // unmount after the fade-out
    return () => clearTimeout(t);
  }, [ready, onDone]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: COLORS.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        opacity: leaving ? 0 : 1,
        transform: leaving ? "scale(1.04)" : "scale(1)",
        transition: "opacity 0.9s ease, transform 0.9s ease",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      {/* monogram with a slow rotating orbit ring */}
      <div style={{ position: "relative", width: 92, height: 92, display: "grid", placeItems: "center" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: `1px solid ${COLORS.cyan}22`,
            borderTopColor: COLORS.cyan,
            borderRightColor: COLORS.magenta,
            animation: "spin 1.1s linear infinite",
          }}
        />
        <div
          style={{
            ...gradientText,
            fontFamily: FONTS.mono,
            fontSize: 30,
            fontWeight: 700,
            animation: "pulse-glow 2s ease-in-out infinite",
          }}
        >
          {"<R/>"}
        </div>
      </div>

      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: "clamp(28px, 6vw, 46px)",
          fontWeight: 700,
          letterSpacing: 12,
          color: "#fff",
          textShadow: `0 0 30px ${COLORS.cyan}55`,
        }}
      >
        RASALI
      </div>

      {/* real progress bar */}
      <div style={{ width: "min(280px, 70vw)", marginTop: 6 }}>
        <div style={{ height: 3, borderRadius: 3, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div
            style={{
              width: `${Math.min(100, progress)}%`,
              height: "100%",
              background: GRADIENT,
              boxShadow: `0 0 12px ${COLORS.cyan}88`,
              transition: "width 0.3s ease",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 10,
            fontFamily: FONTS.mono,
            fontSize: 10,
            letterSpacing: 3,
            color: COLORS.dim,
            textTransform: "uppercase",
          }}
        >
          <span>Charting the stars</span>
          <span>{Math.round(Math.min(100, progress))}%</span>
        </div>
      </div>
    </div>
  );
}
