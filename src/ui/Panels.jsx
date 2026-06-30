import { COLORS, FONTS, gradientText } from "../theme";
import { PROFILE, STATS, SKILLS, PROJECTS, TIMELINE, CONTACT_LINKS } from "../data/content";

const card = {
  background: "rgba(8,10,22,0.55)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
  border: `1px solid ${COLORS.border}`,
  borderRadius: 16,
  padding: 26,
};

const kicker = {
  fontFamily: FONTS.mono,
  fontSize: 11,
  letterSpacing: 4,
  textTransform: "uppercase",
  color: COLORS.magenta,
  marginBottom: 10,
};

const h2 = {
  fontFamily: FONTS.mono,
  fontSize: "clamp(24px, 3vw, 34px)",
  fontWeight: 700,
  color: "#fff",
  margin: "0 0 16px",
  lineHeight: 1.15,
};

function Panel({ label, children }) {
  return (
    <div style={card}>
      <div style={kicker}>{"// "}{label}</div>
      {children}
    </div>
  );
}

export function AboutPanel() {
  return (
    <Panel label="about — earth">
      <h2 style={h2}>
        Crafting intelligent <span style={gradientText}>software systems</span>
      </h2>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: COLORS.text, marginBottom: 18 }}>
        {PROFILE.about}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
        {STATS.map((s) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 22, color: s.color }}>
              {s.value}{s.suffix}
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 9, color: COLORS.dim, letterSpacing: 1 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function SkillsPanel() {
  return (
    <Panel label="skills — gas giant">
      <h2 style={h2}>Skills &amp; Tools</h2>
      {SKILLS.map((s) => (
        <div key={s.name} style={{ marginBottom: 12 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: FONTS.mono,
              fontSize: 12,
              color: COLORS.text,
              marginBottom: 5,
            }}
          >
            <span>{s.name}</span>
            <span style={{ color: COLORS.dim }}>{s.level}%</span>
          </div>
          <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
            <div
              style={{
                width: `${s.level}%`,
                height: "100%",
                borderRadius: 3,
                background: `linear-gradient(90deg, ${s.color}, ${COLORS.cyan})`,
                boxShadow: `0 0 10px ${s.color}66`,
              }}
            />
          </div>
        </div>
      ))}
    </Panel>
  );
}

// The project list scrolls vertically *inside* the card. The page itself
// navigates horizontally between planets on wheel events (see Overlay), so we
// must isolate this container: stopPropagation on wheel/touch keeps the inner
// scroll from bubbling up and triggering the parent's flight navigation.
function ScrollList({ children }) {
  const stop = (e) => e.stopPropagation();
  return (
    <div
      onWheel={stop}
      onTouchMove={stop}
      style={{
        display: "grid",
        gap: 10,
        maxHeight: "46vh",
        overflowY: "auto",
        overscrollBehavior: "contain", // don't chain scroll to the page
        paddingRight: 6,
      }}
    >
      {children}
    </div>
  );
}

export function ProjectsPanel() {
  return (
    <Panel label="projects — ringed world">
      <h2 style={h2}>Selected Work</h2>
      <ScrollList>
        {PROJECTS.map((p) => (
          <div
            key={p.title}
            style={{
              border: `1px solid ${COLORS.border}`,
              borderRadius: 10,
              padding: 14,
              background: "rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ fontSize: 18, marginBottom: 4 }}>{p.icon}</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: "#fff", fontWeight: 600 }}>
              {p.title}
            </div>
            <p style={{ fontSize: 12, color: COLORS.dim, lineHeight: 1.5, margin: "6px 0 8px" }}>
              {p.desc}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {p.tags.map((t) => (
                <span
                  key={t}
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    padding: "2px 8px",
                    borderRadius: 20,
                    background: `${COLORS.cyan}11`,
                    border: `1px solid ${COLORS.cyan}22`,
                    color: COLORS.cyan,
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </ScrollList>
    </Panel>
  );
}

export function ExperiencePanel() {
  return (
    <Panel label="experience — ice world">
      <h2 style={h2}>Journey</h2>
      {TIMELINE.map((t) => (
        <div key={t.year} style={{ marginBottom: 16, paddingLeft: 14, borderLeft: `2px solid ${COLORS.cyan}55` }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.cyan }}>{t.year}</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#fff", margin: "2px 0" }}>{t.role}</div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.magenta, marginBottom: 6 }}>
            {t.org}
          </div>
          <p style={{ fontSize: 12, color: COLORS.dim, lineHeight: 1.6, margin: 0 }}>{t.desc}</p>
        </div>
      ))}
    </Panel>
  );
}

export function ContactPanel() {
  return (
    <Panel label="contact — home">
      <h2 style={h2}>
        Let's build something <span style={gradientText}>together</span>
      </h2>
      <p style={{ fontSize: 14, color: COLORS.dim, lineHeight: 1.7, marginBottom: 18 }}>
        Open to remote opportunities in software engineering, ML/AI research, and full-stack development.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {CONTACT_LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              borderRadius: 8,
              border: `1px solid ${COLORS.cyan}44`,
              background: `${COLORS.cyan}10`,
              color: COLORS.cyan,
              fontFamily: FONTS.mono,
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            {l.icon} {l.label}
          </a>
        ))}
      </div>
    </Panel>
  );
}

export const PANEL_BY_ID = {
  about: AboutPanel,
  skills: SkillsPanel,
  projects: ProjectsPanel,
  experience: ExperiencePanel,
  contact: ContactPanel,
};
