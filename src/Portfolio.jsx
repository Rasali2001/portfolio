import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#06060e",
  card: "rgba(12,12,24,0.85)",
  cyan: "#00e5ff",
  magenta: "#ff2d95",
  purple: "#a855f7",
  text: "#d4d4e8",
  dim: "#5a5a7a",
  border: "rgba(0,229,255,0.12)",
};

// ─── Neural Network Canvas ───
function NeuralCanvas() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -1000, y: -1000 });
  const nodes = useRef([]);
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const COUNT = Math.min(80, Math.floor((w * h) / 15000));
    nodes.current = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
      pulse: Math.random() * Math.PI * 2,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      const t = e.touches ? e.touches[0] : e;
      mouse.current = { x: t.clientX, y: t.clientY };
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const pts = nodes.current;
      const mx = mouse.current.x;
      const my = mouse.current.y;
      const t = performance.now() * 0.001;

      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.pulse += 0.02;

        const dx = mx - p.x;
        const dy = my - p.y;
        const dm = Math.sqrt(dx * dx + dy * dy);
        if (dm < 200) {
          p.x -= dx * 0.008;
          p.y -= dy * 0.008;
        }
      }

      // connections
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 160) {
            const alpha = (1 - d / 160) * 0.3;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // nodes
      for (const p of pts) {
        const glow = Math.sin(p.pulse) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * glow, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${glow * 0.8})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * glow * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${glow * 0.08})`;
        ctx.fill();
      }

      raf.current = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}

// ─── Glitch Text ───
function GlitchText({ text, tag: Tag = "h1", style }) {
  const [display, setDisplay] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?/~`01";
    let i = 0;
    const iv = setInterval(() => {
      if (i <= text.length) {
        const revealed = text.slice(0, i);
        const scramble = Array.from({ length: Math.min(3, text.length - i) }, () =>
          chars[Math.floor(Math.random() * chars.length)]
        ).join("");
        setDisplay(revealed + scramble);
        i++;
      } else {
        setDone(true);
        clearInterval(iv);
      }
    }, 50);
    return () => clearInterval(iv);
  }, [text]);

  return (
    <Tag
      style={{
        ...style,
        position: "relative",
        display: "inline-block",
      }}
    >
      {display}
      {done && (
        <span
          style={{
            position: "absolute",
            bottom: -4,
            left: 0,
            width: "100%",
            height: 2,
            background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.magenta})`,
            borderRadius: 1,
          }}
        />
      )}
    </Tag>
  );
}

// ─── Typing subtitle ───
function TypingText({ lines }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const line = lines[lineIdx];
    let timeout;
    if (!deleting && charIdx < line.length) {
      timeout = setTimeout(() => setCharIdx((c) => c + 1), 70);
    } else if (!deleting && charIdx === line.length) {
      timeout = setTimeout(() => setDeleting(true), 2000);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx((c) => c - 1), 35);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setLineIdx((l) => (l + 1) % lines.length);
    }
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, lineIdx, lines]);

  return (
    <span>
      {lines[lineIdx].slice(0, charIdx)}
      <span
        style={{
          borderRight: `2px solid ${COLORS.cyan}`,
          marginLeft: 2,
          animation: "blink 1s step-end infinite",
        }}
      >
        &nbsp;
      </span>
    </span>
  );
}

// ─── Scroll Reveal ───
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(30px)",
        transition: "opacity 0.7s ease, transform 0.7s ease",
      }}
    >
      {children}
    </div>
  );
}

// ─── Skill Bar ───
function SkillBar({ name, level, color, delay }) {
  const ref = useRef(null);
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => setFilled(level), delay);
          obs.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [level, delay]);

  return (
    <div ref={ref} style={{ marginBottom: 18 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          color: COLORS.text,
        }}
      >
        <span>{name}</span>
        <span style={{ color: COLORS.dim }}>{level}%</span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 3,
          background: "rgba(255,255,255,0.04)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${filled}%`,
            height: "100%",
            borderRadius: 3,
            background: `linear-gradient(90deg, ${color}, ${COLORS.cyan})`,
            boxShadow: `0 0 12px ${color}44`,
            transition: "width 1.2s cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </div>
    </div>
  );
}

// ─── Project Card ───
function ProjectCard({ project }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: COLORS.card,
        border: `1px solid ${hover ? COLORS.cyan + "55" : COLORS.border}`,
        borderRadius: 12,
        padding: 28,
        transition: "all 0.35s ease",
        transform: hover ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hover
          ? `0 8px 40px rgba(0,229,255,0.1), inset 0 1px 0 ${COLORS.cyan}22`
          : `0 2px 12px rgba(0,0,0,0.3)`,
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* glow line at top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: hover ? "100%" : "0%",
          height: 2,
          background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.magenta})`,
          transition: "width 0.5s ease",
        }}
      />
      <div style={{ fontSize: 28, marginBottom: 12 }}>{project.icon}</div>
      <h3
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 16,
          color: "#fff",
          margin: "0 0 10px",
          fontWeight: 600,
        }}
      >
        {project.title}
      </h3>
      <p
        style={{
          fontSize: 13,
          color: COLORS.dim,
          lineHeight: 1.6,
          margin: "0 0 16px",
        }}
      >
        {project.desc}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {project.tags.map((tag) => (
          <span
            key={tag}
            style={{
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              padding: "3px 10px",
              borderRadius: 20,
              background: `${COLORS.cyan}11`,
              border: `1px solid ${COLORS.cyan}22`,
              color: COLORS.cyan,
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Nav ───
function Nav({ active }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = ["about", "skills", "projects", "experience", "contact"];

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: "16px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: scrolled ? "rgba(6,6,14,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? `1px solid ${COLORS.border}` : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 18,
          fontWeight: 700,
          background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {"<R/>"}
      </div>
      <div style={{ display: "flex", gap: 28 }}>
        {links.map((l) => (
          <a
            key={l}
            href={`#${l}`}
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              color: active === l ? COLORS.cyan : COLORS.dim,
              textDecoration: "none",
              textTransform: "uppercase",
              letterSpacing: 2,
              transition: "color 0.3s",
              borderBottom: active === l ? `1px solid ${COLORS.cyan}` : "none",
              paddingBottom: 2,
            }}
          >
            {l}
          </a>
        ))}
      </div>
    </nav>
  );
}

// ─── Section ───
function Section({ id, children }) {
  return (
    <section
      id={id}
      style={{
        minHeight: "100vh",
        padding: "120px 24px 80px",
        maxWidth: 1000,
        margin: "0 auto",
        position: "relative",
        zIndex: 1,
      }}
    >
      {children}
    </section>
  );
}

function SectionLabel({ label }) {
  return (
    <div
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
        color: COLORS.magenta,
        textTransform: "uppercase",
        letterSpacing: 4,
        marginBottom: 12,
      }}
    >
      {"// "}{label}
    </div>
  );
}

// ─── MAIN ───
export default function Portfolio() {
  const [active, setActive] = useState("about");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 300);

    const sections = ["about", "skills", "projects", "experience", "contact"];
    const onScroll = () => {
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight / 2 && r.bottom > 0) {
            setActive(id);
          }
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const skills = [
    { name: "React.js", level: 88, color: "#61dafb" },
    { name: "ASP.NET Core", level: 82, color: COLORS.purple },
    { name: "Python / ML", level: 75, color: "#fbbf24" },
    { name: "MSSQL / Databases", level: 80, color: COLORS.magenta },
    { name: "JavaScript / TypeScript", level: 85, color: "#f59e0b" },
    { name: "Git / DevOps", level: 70, color: "#34d399" },
  ];

  const projects = [
    {
      icon: "🧠",
      title: "Driver Distraction Detection",
      desc: "Explainable lightweight deep learning system using visual attention maps for real-time driver distraction detection with integrated XAI.",
      tags: ["PyTorch", "Grad-CAM", "CNN", "XAI", "Computer Vision"],
    },
    {
      icon: "⚡",
      title: "Workflow Management System",
      desc: "Multi-company workflow platform with global e-signatures, automatic PDF report generation, and role-based access isolation.",
      tags: ["React 18", ".NET 10", "SQL Server", "Material UI"],
    },
    {
      icon: "🛡️",
      title: "Tactical Decision Engine",
      desc: "Multi-agent reinforcement learning system for cooperative tactical decision-making with real-time visual simulation.",
      tags: ["Python", "RL", "Multi-Agent", "Simulation"],
    },
    {
      icon: "🌐",
      title: "Enterprise Web Platform",
      desc: "Full-stack enterprise application built during industry placement with RESTful APIs, Entity Framework, and responsive UI.",
      tags: ["React.js", "ASP.NET Core", "MSSQL", "EF Core"],
    },
  ];

  const timeline = [
    {
      year: "2025–2026",
      role: "Final Year — Software Engineering",
      org: "University of Westminster / IIT Sri Lanka",
      desc: "Specializing in ML/AI with research focus on explainable deep learning for real-time systems. Building production-grade FYP.",
    },
    {
      year: "2024–2025",
      role: "Intern Developer",
      org: "AmSafe Global Services",
      desc: "Developed full-stack features with React.js, ASP.NET Core, MSSQL, and Entity Framework under real production constraints.",
    },
  ];

  return (
    <div
      style={{
        background: COLORS.bg,
        color: COLORS.text,
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: ${COLORS.bg}; }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        ::selection { background: ${COLORS.cyan}33; color: #fff; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.cyan}33; border-radius: 3px; }
      `}</style>

      <NeuralCanvas />

      {/* Scanline overlay */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 3px)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      <Nav active={active} />

      {/* ── HERO ── */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "0 24px",
          position: "relative",
          zIndex: 1,
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(20px)",
          transition: "all 1s ease 0.5s",
        }}
      >
        {/* Status badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 16px",
            borderRadius: 20,
            border: `1px solid ${COLORS.cyan}33`,
            background: `${COLORS.cyan}08`,
            marginBottom: 32,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: COLORS.cyan,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#34d399",
              boxShadow: "0 0 8px #34d39966",
            }}
          />
          AVAILABLE FOR OPPORTUNITIES
        </div>

        <GlitchText
          text="RASALI"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(48px, 10vw, 96px)",
            fontWeight: 700,
            color: "#fff",
            letterSpacing: 8,
            lineHeight: 1.1,
          }}
        />

        <div
          style={{
            marginTop: 24,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(14px, 2.5vw, 20px)",
            color: COLORS.dim,
            height: 32,
          }}
        >
          <TypingText
            lines={[
              "Software Engineer",
              "ML / AI Enthusiast",
              "Full-Stack Developer",
              "Building Intelligent Systems",
            ]}
          />
        </div>

        {/* Scroll indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 40,
            animation: "float 2.5s ease-in-out infinite",
          }}
        >
          <div
            style={{
              width: 24,
              height: 40,
              borderRadius: 12,
              border: `2px solid ${COLORS.cyan}44`,
              display: "flex",
              justifyContent: "center",
              paddingTop: 8,
            }}
          >
            <div
              style={{
                width: 3,
                height: 8,
                borderRadius: 2,
                background: COLORS.cyan,
                animation: "float 1.5s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <Section id="about">
        <Reveal>
          <SectionLabel label="about me" />
          <h2
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(28px, 5vw, 42px)",
              color: "#fff",
              fontWeight: 700,
              marginBottom: 32,
              lineHeight: 1.2,
            }}
          >
            Crafting intelligent
            <br />
            <span
              style={{
                background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              software systems
            </span>
          </h2>
        </Reveal>
        <Reveal delay={200}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
            }}
          >
            <div
              style={{
                background: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: 28,
              }}
            >
              <p style={{ fontSize: 15, lineHeight: 1.8, color: COLORS.text }}>
                Final-year Software Engineering student at the University of
                Westminster with hands-on industry experience in full-stack
                development. My current research explores explainable AI for
                real-time computer vision — making deep learning models not just
                accurate, but transparent and trustworthy.
              </p>
            </div>
            <div
              style={{
                background: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: 28,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 13,
                color: COLORS.dim,
                lineHeight: 2.2,
              }}
            >
              <div>
                <span style={{ color: COLORS.cyan }}>location</span>
                <span style={{ color: COLORS.dim }}>{" : "}</span>
                <span style={{ color: "#fff" }}>"Sri Lanka"</span>
              </div>
              <div>
                <span style={{ color: COLORS.cyan }}>degree</span>
                <span style={{ color: COLORS.dim }}>{" : "}</span>
                <span style={{ color: "#fff" }}>"BEng Software Engineering"</span>
              </div>
              <div>
                <span style={{ color: COLORS.cyan }}>focus</span>
                <span style={{ color: COLORS.dim }}>{" : "}</span>
                <span style={{ color: "#fff" }}>"ML / Explainable AI"</span>
              </div>
              <div>
                <span style={{ color: COLORS.cyan }}>seeking</span>
                <span style={{ color: COLORS.dim }}>{" : "}</span>
                <span style={{ color: "#fff" }}>"Remote Opportunities"</span>
              </div>
              <div>
                <span style={{ color: COLORS.cyan }}>interests</span>
                <span style={{ color: COLORS.dim }}>{" : "}</span>
                <span style={{ color: "#fff" }}>["AI", "History", "Writing"]</span>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ── SKILLS ── */}
      <Section id="skills">
        <Reveal>
          <SectionLabel label="tech stack" />
          <h2
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(28px, 5vw, 42px)",
              color: "#fff",
              fontWeight: 700,
              marginBottom: 48,
            }}
          >
            Skills & Tools
          </h2>
        </Reveal>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 40,
          }}
        >
          <div>
            {skills.slice(0, 3).map((s, i) => (
              <Reveal key={s.name} delay={i * 150}>
                <SkillBar {...s} delay={i * 200} />
              </Reveal>
            ))}
          </div>
          <div>
            {skills.slice(3).map((s, i) => (
              <Reveal key={s.name} delay={(i + 3) * 150}>
                <SkillBar {...s} delay={(i + 3) * 200} />
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── PROJECTS ── */}
      <Section id="projects">
        <Reveal>
          <SectionLabel label="selected work" />
          <h2
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(28px, 5vw, 42px)",
              color: "#fff",
              fontWeight: 700,
              marginBottom: 48,
            }}
          >
            Projects
          </h2>
        </Reveal>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
          }}
        >
          {projects.map((p, i) => (
            <Reveal key={p.title} delay={i * 150}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── EXPERIENCE ── */}
      <Section id="experience">
        <Reveal>
          <SectionLabel label="journey" />
          <h2
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(28px, 5vw, 42px)",
              color: "#fff",
              fontWeight: 700,
              marginBottom: 48,
            }}
          >
            Experience
          </h2>
        </Reveal>
        <div style={{ position: "relative", paddingLeft: 32 }}>
          {/* timeline line */}
          <div
            style={{
              position: "absolute",
              left: 6,
              top: 8,
              bottom: 8,
              width: 2,
              background: `linear-gradient(180deg, ${COLORS.cyan}, ${COLORS.magenta}44)`,
            }}
          />
          {timeline.map((t, i) => (
            <Reveal key={i} delay={i * 200}>
              <div style={{ marginBottom: 40, position: "relative" }}>
                {/* dot */}
                <div
                  style={{
                    position: "absolute",
                    left: -32,
                    top: 8,
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: COLORS.bg,
                    border: `2px solid ${COLORS.cyan}`,
                    boxShadow: `0 0 12px ${COLORS.cyan}44`,
                  }}
                />
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12,
                    color: COLORS.cyan,
                    marginBottom: 6,
                  }}
                >
                  {t.year}
                </div>
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    color: "#fff",
                    marginBottom: 4,
                  }}
                >
                  {t.role}
                </h3>
                <div
                  style={{
                    fontSize: 14,
                    color: COLORS.magenta,
                    marginBottom: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {t.org}
                </div>
                <p style={{ fontSize: 14, color: COLORS.dim, lineHeight: 1.7 }}>
                  {t.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── CONTACT ── */}
      <Section id="contact">
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <SectionLabel label="get in touch" />
            <h2
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(28px, 5vw, 42px)",
                color: "#fff",
                fontWeight: 700,
                marginBottom: 20,
              }}
            >
              Let's Build Something
              <br />
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Together
              </span>
            </h2>
            <p
              style={{
                color: COLORS.dim,
                fontSize: 16,
                maxWidth: 500,
                margin: "0 auto 40px",
                lineHeight: 1.7,
              }}
            >
              Open to remote opportunities in software engineering, ML/AI research, and full-stack development.
            </p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              {[
                { label: "Email", href: "mailto:rasalioshadi@gmail.com", icon: "✉" },
                { label: "GitHub", href: "https://github.com/Rasali2001", icon: "⌘" },
                { label: "LinkedIn", href: "https://www.linkedin.com/in/rasalioshadi", icon: "◉" },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 28px",
                    borderRadius: 8,
                    border: `1px solid ${COLORS.cyan}33`,
                    background: `${COLORS.cyan}08`,
                    color: COLORS.cyan,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13,
                    textDecoration: "none",
                    transition: "all 0.3s",
                  }}
                >
                  {link.icon} {link.label}
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          padding: "40px 24px",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12,
          color: COLORS.dim,
          position: "relative",
          zIndex: 1,
          borderTop: `1px solid ${COLORS.border}`,
        }}
      >
        <span style={{ color: COLORS.cyan }}>{"<"}</span>
        {" Designed & Built by Rasali "}
        <span style={{ color: COLORS.cyan }}>{"/>"}</span>
        <span style={{ color: COLORS.dim }}> · 2026</span>
      </footer>
    </div>
  );
}
