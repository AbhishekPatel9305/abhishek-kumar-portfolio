import {
  ArrowUpRight,
  Award,
  BookOpen,
  Code2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  Trophy,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { SiGithub, SiLinkedin } from "react-icons/si";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  type CertCategory,
  EDUCATION,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
  TRAINING,
} from "./data/portfolio";

const NAV_ITEMS = [
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certifications", href: "#certifications" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

const CERT_FILTERS: Array<"All" | CertCategory> = [
  "All",
  "Oracle & Cloud",
  "AI & Algorithms",
  "Networking & Web",
];

function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    const initial: "dark" | "light" = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const toggle = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("portfolio-theme", next);
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  };

  return { theme, toggle };
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8">
      <p
        className="font-mono-label mb-2 text-xs font-semibold uppercase tracking-widest"
        style={{ color: "var(--primary)" }}
      >
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function App() {
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [certFilter, setCertFilter] = useState<"All" | CertCategory>("All");
  const [msgName, setMsgName] = useState("");
  const [msgBody, setMsgBody] = useState("");

  const visibleCerts =
    certFilter === "All"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === certFilter);

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Portfolio inquiry from ${msgName || "Visitor"}`,
  )}&body=${encodeURIComponent(msgBody || "Hi Abhishek,")}`;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      {/* Sticky Navbar */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg) 82%, transparent)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2 font-semibold tracking-tight">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg font-mono-label text-xs font-bold"
              style={{
                backgroundColor: "var(--primary-soft)",
                color: "var(--primary)",
                border: "1px solid color-mix(in srgb, var(--primary) 35%, transparent)",
              }}
            >
              AK
            </span>
            <span>{PROFILE.name}</span>
          </a>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium transition-opacity hover:opacity-100"
                style={{ color: "var(--muted)" }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={PROFILE.resumePdf}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold sm:inline-flex"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Resume
            </a>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg md:hidden"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            className="border-t px-4 py-3 md:hidden"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium"
                  style={{ color: "var(--text)" }}
                >
                  {item.label}
                </a>
              ))}
              <a
                href={PROFILE.resumePdf}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold"
                style={{ color: "var(--primary)" }}
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero-grid-bg relative overflow-hidden border-b" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.35fr_0.65fr] md:py-24">
            <div className="animate-fade-up">
              <div
                className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono-label text-xs font-medium"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  color: "var(--muted)",
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--primary)" }}
                />
                {PROFILE.handle}
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                {PROFILE.name}
              </h1>
              <p
                className="mt-3 text-lg font-medium sm:text-xl"
                style={{ color: "var(--primary)" }}
              >
                {PROFILE.role}
              </p>
              <p
                className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
                style={{ color: "var(--muted)" }}
              >
                {PROFILE.summary}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  View Projects
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={PROFILE.resumePdf}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm" style={{ color: "var(--muted)" }}>
                <a href={PROFILE.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:opacity-80">
                  <SiGithub className="h-4 w-4" /> GitHub
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:opacity-80">
                  <SiLinkedin className="h-4 w-4" /> LinkedIn
                </a>
                <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-1.5 hover:opacity-80">
                  <Mail className="h-4 w-4" /> Email
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {PROFILE.location}
                </span>
              </div>
            </div>

            <div className="animate-fade-up-delay flex flex-col items-center md:items-end">
              <div
                className="relative h-56 w-56 overflow-hidden rounded-2xl p-1 sm:h-64 sm:w-64"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(20,184,166,0.55), rgba(59,130,246,0.55))",
                }}
              >
                <img
                  src={PROFILE.photo}
                  alt="Abhishek Kumar"
                  className="h-full w-full rounded-[14px] object-cover"
                />
              </div>

              <div className="mt-5 grid w-full max-w-[260px] grid-cols-3 gap-2">
                {[
                  { val: "3", lbl: "Live Apps" },
                  { val: "10", lbl: "Certificates" },
                  { val: "6.76", lbl: "CGPA" },
                ].map((stat) => (
                  <div key={stat.lbl} className="surface-card px-2 py-2.5 text-center">
                    <div className="text-base font-bold">{stat.val}</div>
                    <div className="text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--muted)" }}>
                      {stat.lbl}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Projects */}
        <section id="projects" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeader
            eyebrow="Selected Work"
            title="Deployed AI / ML & Web Projects"
            subtitle="End-to-end systems built with clean pipelines, honest evaluation, automated tests, and public live demos."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {FEATURED_PROJECTS.map((project) => (
              <article key={project.title} className="surface-card flex flex-col p-6">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span
                    className="font-mono-label rounded-md px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor:
                        project.accent === "teal"
                          ? "var(--primary-soft)"
                          : "var(--accent-soft)",
                      color:
                        project.accent === "teal" ? "var(--primary)" : "var(--accent)",
                    }}
                  >
                    {project.category}
                  </span>
                </div>

                <h3 className="text-lg font-bold tracking-tight">{project.title}</h3>
                <p className="mt-1 font-mono-label text-[11px]" style={{ color: "var(--muted)" }}>
                  {project.period}
                </p>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.summary}
                </p>

                <ul className="mt-4 space-y-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <span style={{ color: "var(--primary)" }}>▸</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-label rounded-md px-2 py-0.5 text-[10.5px]"
                      style={{
                        backgroundColor: "var(--surface-elevated)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor:
                          project.accent === "teal" ? "#0F766E" : "#1D4ED8",
                      }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {project.liveLabel ?? "Live Demo"}
                    </a>
                  )}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--surface-elevated)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    <SiGithub className="h-3.5 w-3.5" />
                    Source
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MORE_PROJECTS.map((item) => (
              <div key={item.title} className="surface-card flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold">{item.title}</h4>
                  <a
                    href={item.live || item.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${item.title}`}
                    style={{ color: "var(--muted)" }}
                  >
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </a>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {item.note}
                </p>
                <div className="mt-auto flex flex-wrap gap-1 pt-3">
                  {item.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono-label text-[10px]"
                      style={{ color: "var(--primary)" }}
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section
          id="skills"
          className="border-y py-16 sm:py-20"
          style={{ borderColor: "var(--border)", backgroundColor: "color-mix(in srgb, var(--surface) 45%, transparent)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="Capabilities"
              title="Technical Stack"
              subtitle="Core languages, machine learning libraries, web technologies, and engineering tooling."
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="surface-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Code2 className="h-4 w-4" style={{ color: "var(--primary)" }} />
                    <h3 className="text-sm font-bold">{group.title}</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md px-2.5 py-1 text-xs font-medium"
                        style={{
                          backgroundColor: "var(--surface-elevated)",
                          border: "1px solid var(--border)",
                          color: "var(--text)",
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications */}
        <section id="certifications" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Credentials"
              title="Certifications"
              subtitle="Verified cloud, AI, algorithms, networking, and web certifications from Oracle, AlgoUniversity, Coursera, Infosys & freeCodeCamp."
            />
            <div className="mb-8 flex flex-wrap gap-1.5">
              {CERT_FILTERS.map((f) => {
                const active = certFilter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCertFilter(f)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent)" : "var(--surface)",
                      color: active ? "#FFFFFF" : "var(--muted)",
                      border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                    }}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCerts.map((cert) => (
              <div key={cert.title} className="surface-card flex flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono-label text-[11px] font-semibold"
                    style={{ color: "var(--primary)" }}
                  >
                    <Award className="h-3.5 w-3.5" />
                    {cert.issuer}
                  </span>
                  <span className="font-mono-label text-[11px]" style={{ color: "var(--muted)" }}>
                    {cert.date}
                  </span>
                </div>
                <h3 className="text-sm font-semibold leading-snug">{cert.title}</h3>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      <ExternalLink className="h-3 w-3" />
                      {cert.verifyLabel ?? "Verify"}
                    </a>
                  )}
                  {cert.pdfUrl && (
                    <a
                      href={cert.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--surface-elevated)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                      }}
                    >
                      <FileText className="h-3 w-3" />
                      PDF
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Training, Achievements & Education */}
        <section
          id="education"
          className="border-y py-16 sm:py-20"
          style={{ borderColor: "var(--border)", backgroundColor: "color-mix(in srgb, var(--surface) 45%, transparent)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="Background"
              title="Education, Training & Leadership"
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div className="mb-1 flex items-center gap-2 text-sm font-bold">
                  <GraduationCap className="h-4 w-4" style={{ color: "var(--primary)" }} />
                  Education
                </div>
                {EDUCATION.map((edu) => (
                  <div key={edu.school + edu.degree} className="surface-card p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{edu.school}</h3>
                      <span className="font-mono-label text-[11px]" style={{ color: "var(--muted)" }}>
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                      {edu.degree}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-semibold">
                      <span style={{ color: "var(--primary)" }}>{edu.score}</span>
                      <span style={{ color: "var(--muted)" }}>· {edu.location}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="mb-1 flex items-center gap-2 text-sm font-bold">
                  <BookOpen className="h-4 w-4" style={{ color: "var(--primary)" }} />
                  Training
                </div>
                <div className="surface-card p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold">{TRAINING.title}</h3>
                    <span className="font-mono-label text-[11px]" style={{ color: "var(--muted)" }}>
                      {TRAINING.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                    {TRAINING.org}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                    {TRAINING.points.map((pt) => (
                      <li key={pt} className="flex gap-2">
                        <span style={{ color: "var(--primary)" }}>▸</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={TRAINING.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--surface-elevated)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Training Certificate (PDF)
                  </a>
                </div>

                <div className="mb-1 flex items-center gap-2 pt-2 text-sm font-bold">
                  <Trophy className="h-4 w-4" style={{ color: "var(--primary)" }} />
                  Leadership &amp; Achievements
                </div>
                {ACHIEVEMENTS.map((ach) => (
                  <div key={ach.title} className="surface-card p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{ach.title}</h3>
                      <span className="font-mono-label text-[11px]" style={{ color: "var(--muted)" }}>
                        {ach.period}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                      {ach.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeader
            eyebrow="Connect"
            title="Get in Touch"
            subtitle="Reach out directly for collaborations, technical discussions, or AI/ML opportunities."
          />

          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, Icon: Mail },
                { label: "Phone", value: PROFILE.phone, href: PROFILE.phoneHref, Icon: Phone },
                { label: "GitHub", value: "@AbhishekPatel9305", href: PROFILE.github, Icon: SiGithub },
                { label: "LinkedIn", value: "in/abhishekkumar9305", href: PROFILE.linkedin, Icon: SiLinkedin },
              ].map(({ label, value, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  className="surface-card flex flex-col justify-between p-5"
                >
                  <Icon className="h-5 w-5" style={{ color: "var(--primary)" }} />
                  <div className="mt-4">
                    <div className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                      {label}
                    </div>
                    <div className="mt-0.5 break-all text-sm font-semibold">{value}</div>
                  </div>
                </a>
              ))}
            </div>

            <div className="surface-card p-6">
              <h3 className="text-base font-bold">Send a quick message</h3>
              <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                Opens your default email client pre-filled with your message.
              </p>
              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  value={msgName}
                  onChange={(e) => setMsgName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--surface-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                />
                <textarea
                  rows={4}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full resize-none rounded-lg px-3.5 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--surface-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                />
                <div className="flex flex-wrap gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    <Mail className="h-4 w-4" />
                    Send Email
                  </a>
                  <a
                    href={PROFILE.resumePdf}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                    style={{
                      backgroundColor: "var(--surface-elevated)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    <Download className="h-4 w-4" />
                    Resume PDF
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8" style={{ borderColor: "var(--border)" }}>
        <div
          className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6"
          style={{ color: "var(--muted)" }}
        >
          <span>© 2026 {PROFILE.name}. Built with React, TypeScript &amp; Tailwind CSS.</span>
          <div className="flex items-center gap-4">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:opacity-80">
              GitHub
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:opacity-80">
              LinkedIn
            </a>
            <a href={`mailto:${PROFILE.email}`} className="hover:opacity-80">
              Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
