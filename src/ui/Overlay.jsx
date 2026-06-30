import { useEffect } from "react";
import { COLORS, FONTS, gradientText } from "../theme";
import { PROFILE } from "../data/content";
import { WAYPOINTS } from "../space/waypoints";
import { PANEL_BY_ID } from "./Panels";
import TypingText from "../components/TypingText";

// All the 2D interface that floats over the 3D scene: top nav, the active
// section panel (or hero on home), and the prev/next flight controls.
export default function Overlay({ active, setActive, freeLook }) {
  const go = (i) => setActive(Math.max(0, Math.min(WAYPOINTS.length - 1, i)));

  // Arrow keys (and the nav/dots/arrow buttons) change slide. Dragging/swiping
  // or the wheel does NOT change slide — instead it lets you look around the
  // space (writes yaw/pitch into the shared freeLook ref; CameraRig applies it).
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowDown", "ArrowRight"].includes(e.key)) go(active + 1);
      if (["ArrowUp", "ArrowLeft"].includes(e.key)) go(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useEffect(() => {
    const fl = freeLook.current;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    let dragging = false;
    let lx = 0;
    let ly = 0;
    const down = (e) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
    };
    const move = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      fl.yaw = clamp(fl.yaw + dx * 0.0022, 0.6);
      fl.pitch = clamp(fl.pitch + dy * 0.0022, 0.36);
    };
    const up = () => (dragging = false);
    const wheel = (e) => {
      fl.pitch = clamp(fl.pitch + e.deltaY * 0.0007, 0.36);
      fl.yaw = clamp(fl.yaw + (e.deltaX || 0) * 0.0007, 0.6);
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("wheel", wheel, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("wheel", wheel);
    };
  }, [freeLook]);

  const wp = WAYPOINTS[active];
  const Panel = PANEL_BY_ID[wp.id];
  const isHome = wp.id === "home";

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 10, pointerEvents: "none" }}>
      {/* ── Top nav ── */}
      <nav
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "18px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pointerEvents: "auto",
        }}
      >
        <button onClick={() => go(0)} style={{ ...gradientText, ...btnReset, fontFamily: FONTS.mono, fontSize: 18, fontWeight: 700 }}>
          {"<R/>"}
        </button>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          {WAYPOINTS.filter((w) => w.id !== "home").map((w) => {
            const i = WAYPOINTS.indexOf(w);
            return (
              <button
                key={w.id}
                onClick={() => go(i)}
                style={{
                  ...btnReset,
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: i === active ? COLORS.cyan : COLORS.dim,
                  borderBottom: i === active ? `1px solid ${COLORS.cyan}` : "1px solid transparent",
                  paddingBottom: 2,
                  transition: "color 0.3s",
                }}
              >
                {w.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── Home hero ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          opacity: isHome ? 1 : 0,
          transform: isHome ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
          pointerEvents: isHome ? "auto" : "none",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            letterSpacing: 4,
            color: COLORS.cyan,
            border: `1px solid ${COLORS.cyan}33`,
            background: `${COLORS.cyan}08`,
            borderRadius: 20,
            padding: "6px 16px",
            marginBottom: 26,
          }}
        >
          ◦ AVAILABLE FOR OPPORTUNITIES
        </div>
        <h1
          style={{
            fontFamily: FONTS.mono,
            fontSize: "clamp(54px, 11vw, 120px)",
            fontWeight: 700,
            letterSpacing: 10,
            color: "#fff",
            margin: 0,
            textShadow: `0 0 40px ${COLORS.cyan}55`,
          }}
        >
          {PROFILE.name}
        </h1>
        <div style={{ fontFamily: FONTS.mono, fontSize: "clamp(13px,2vw,18px)", color: COLORS.dim, marginTop: 18, height: 28 }}>
          <TypingText lines={PROFILE.roles} />
        </div>
        <button onClick={() => go(1)} style={{ ...beginBtn }}>
          BEGIN JOURNEY →
        </button>
      </div>

      {/* ── Section panel (left) ── */}
      {Panel && (
        <div
          key={wp.id}
          style={{
            position: "absolute",
            left: "clamp(16px, 5vw, 80px)",
            top: "50%",
            transform: `translateY(-50%) translateX(${isHome ? "-20px" : "0"})`,
            width: "min(440px, 88vw)",
            opacity: isHome ? 0 : 1,
            transition: "opacity 0.5s ease 0.15s, transform 0.5s ease",
            pointerEvents: "auto",
            animation: !isHome ? "panel-in 0.6s ease" : "none",
          }}
        >
          <Panel />
        </div>
      )}

      {/* ── Flight controls (bottom) ── */}
      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
          pointerEvents: "auto",
        }}
      >
        <button onClick={() => go(active - 1)} disabled={active === 0} style={navArrow(active === 0)}>
          ←
        </button>
        <div style={{ display: "flex", gap: 8 }}>
          {WAYPOINTS.map((w, i) => (
            <button
              key={w.id}
              onClick={() => go(i)}
              title={w.label}
              style={{
                ...btnReset,
                width: i === active ? 22 : 8,
                height: 8,
                borderRadius: 4,
                background: i === active ? COLORS.cyan : COLORS.dim,
                boxShadow: i === active ? `0 0 10px ${COLORS.cyan}` : "none",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>
        <button
          onClick={() => go(active + 1)}
          disabled={active === WAYPOINTS.length - 1}
          style={navArrow(active === WAYPOINTS.length - 1)}
        >
          →
        </button>
      </div>
    </div>
  );
}

const btnReset = {
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: 0,
};

const beginBtn = {
  ...btnReset,
  marginTop: 40,
  fontFamily: FONTS.mono,
  fontSize: 13,
  letterSpacing: 2,
  color: "#03030a",
  background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`,
  padding: "12px 30px",
  borderRadius: 30,
  fontWeight: 700,
  boxShadow: `0 0 30px ${COLORS.cyan}55`,
};

function navArrow(disabled) {
  return {
    ...btnReset,
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: `1px solid ${COLORS.cyan}33`,
    background: "rgba(8,10,22,0.6)",
    backdropFilter: "blur(10px)",
    color: disabled ? COLORS.dim : COLORS.cyan,
    fontSize: 18,
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.4 : 1,
    transition: "all 0.3s",
  };
}
