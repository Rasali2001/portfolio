// ─── All editable content lives here. Change text/links in one place. ───
import { COLORS } from "../theme";

export const PROFILE = {
  name: "RASALI",
  roles: [
    "Software Engineer",
    "ML / AI Enthusiast",
    "Full-Stack Developer",
    "Building Intelligent Systems",
  ],
  about:
    "Final year Software Engineering student at the University of Westminster with hands on industry experience in full stack development. My current research explores explainable AI for real time computer vision making deep learning models not just accurate, but transparent and trustworthy.",
  facts: [
    { key: "location", value: '"Sri Lanka"' },
    { key: "degree", value: '"BEng Software Engineering"' },
    { key: "focus", value: '"ML / Explainable AI"' },
    { key: "seeking", value: '"Remote Opportunities"' },
    { key: "interests", value: '["AI", "History", "Writing"]' },
  ],
};

// Headline stats — the glowing "stat card" row, inspired by the ad mockups.
export const STATS = [
  { label: "Years Coding", value: 4, suffix: "+", color: COLORS.cyan },
  { label: "Projects Built", value: 12, suffix: "+", color: COLORS.magenta },
  { label: "Tech Mastered", value: 15, suffix: "+", color: COLORS.purple },
  { label: "Coffee / Week", value: 21, suffix: "", color: COLORS.amber },
];

export const SKILLS = [
  { name: "React.js", level: 88, color: "#61dafb" },
  { name: "ASP.NET Core", level: 82, color: COLORS.purple },
  { name: "Python / ML", level: 75, color: COLORS.amber },
  { name: "MSSQL / Databases", level: 80, color: COLORS.magenta },
  { name: "JavaScript / TypeScript", level: 85, color: "#f59e0b" },
  { name: "Git / DevOps", level: 70, color: COLORS.green },
];

export const PROJECTS = [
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

export const TIMELINE = [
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

export const NAV_LINKS = ["about", "skills", "projects", "experience", "contact"];

export const CONTACT_LINKS = [
  { label: "Email", href: "mailto:rasalioshadi@gmail.com", icon: "✉" },
  { label: "GitHub", href: "https://github.com/Rasali2001", icon: "⌘" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rasalioshadi", icon: "◉" },
];
