import { ArrowUpRight, Check, Copy, Play } from "lucide-react";
import { type PointerEvent, useCallback, useEffect, useState } from "react";
import { CustomCursor } from "./components/CustomCursor";
import { InteractiveField } from "./components/InteractiveField";
import { type DemoKind, LiveDemoModal } from "./components/LiveDemoModal";
import { Magnetic } from "./components/Magnetic";
import {
  CERTIFICATIONS,
  EDUCATION,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
  TRAINING,
} from "./data/portfolio";

function useIstTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(new Date()),
        );
      } catch {
        setTime("");
      }
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

function useScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setPct(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return pct;
}

function useRevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function App() {
  const istTime = useIstTime();
  const scrollPct = useScrollProgress();
  useRevealObserver();

  const [copied, setCopied] = useState(false);
  const [activeDemo, setActiveDemo] = useState<DemoKind>(null);
  const [showExtraCerts, setShowExtraCerts] = useState(false);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  const handleRowSpotlight = useCallback((e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const visibleCerts = showExtraCerts
    ? CERTIFICATIONS
    : CERTIFICATIONS.filter((c) => c.onResume);

  const extraCount = CERTIFICATIONS.filter((c) => !c.onResume).length;

  return (
    <div
      className="relative min-h-screen w-full"
      style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />
      <LiveDemoModal demo={activeDemo} onClose={() => setActiveDemo(null)} />

      {/* Minimal sticky nav */}
      <header
        className="fixed inset-x-0 top-0 z-40 transition-colors"
        style={{ backgroundColor: "rgba(7, 7, 9, 0.76)", backdropFilter: "blur(12px)" }}
      >
        <div
          className="h-[2px] transition-[width] duration-75"
          style={{ width: `${scrollPct}%`, backgroundColor: "var(--accent)" }}
        />
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-4 sm:px-8 md:px-12">
          <a href="#top" className="font-display text-sm font-bold tracking-tight sm:text-[15px]">
            Abhishek<span style={{ color: "var(--accent)" }}>.</span>
          </a>

          <nav className="flex items-center gap-5 text-[13px] sm:gap-7">
            <a href="#projects" className="ink-link hidden md:inline-flex">Projects</a>
            <a href="#training" className="ink-link hidden md:inline-flex">Training</a>
            <a href="#credentials" className="ink-link hidden md:inline-flex">Skills &amp; Certs</a>
            <a href="#education" className="ink-link hidden sm:inline-flex">Education</a>
            <a href="#contact" className="ink-link hidden sm:inline-flex">Contact</a>
            <Magnetic>
              <a
                href={PROFILE.resumePdf}
                download="Abhishek_Kumar_CV.pdf"
                className="inline-block rounded-full border px-4 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
              >
                Resume
              </a>
            </Magnetic>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* Full-viewport interactive hero */}
        <section className="relative flex min-h-[100svh] w-full items-center overflow-hidden pt-20">
          <InteractiveField />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(7,7,9,0.58) 0%, rgba(7,7,9,0.18) 60%, var(--bg) 100%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 py-16 sm:px-8 md:px-12">
            <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1.6fr)_260px] lg:gap-16">
              <div>
                <p
                  className="hero-rise-1 font-mono-meta text-xs tracking-wide"
                  style={{ color: "var(--ink-2)" }}
                >
                  {PROFILE.location}
                  {istTime ? ` · ${istTime} IST` : ""}
                </p>

                <h1 className="hero-rise-1 font-display mt-6 text-[clamp(3.2rem,9.6vw,8.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em]">
                  Abhishek
                  <br />
                  Kumar<span style={{ color: "var(--accent)" }}>.</span>
                </h1>

                <p
                  className="hero-rise-2 mt-8 max-w-xl text-base leading-relaxed sm:text-xl sm:leading-relaxed"
                  style={{ color: "var(--ink-2)" }}
                >
                  {PROFILE.tagline}
                </p>

                <div className="hero-rise-3 mt-10 flex flex-wrap items-center gap-4">
                  <Magnetic>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-95"
                      style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? "Email copied" : "Email me"}</span>
                    </button>
                  </Magnetic>

                  <Magnetic>
                    <a
                      href="#projects"
                      className="inline-flex items-center gap-1.5 rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--accent)]"
                      style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                    >
                      See projects
                    </a>
                  </Magnetic>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pl-1 text-sm">
                    <a href={PROFILE.phoneHref} className="ink-link font-mono-meta text-xs">
                      {PROFILE.phone}
                    </a>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="ink-link">
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={PROFILE.github} target="_blank" rel="noreferrer" className="ink-link">
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="hero-rise-2 hidden lg:block">
                <div
                  className="overflow-hidden rounded-2xl border"
                  style={{ borderColor: "var(--line-strong)" }}
                >
                  <img
                    src={PROFILE.photo}
                    alt="Abhishek Kumar"
                    className="aspect-[4/5] w-full object-cover object-top grayscale transition-[filter,transform] duration-700 hover:scale-[1.04] hover:grayscale-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet kinetic discipline strip */}
        <div
          className="overflow-hidden border-y py-4"
          style={{ borderColor: "var(--line)" }}
          aria-hidden="true"
        >
          <div
            className="marquee-track font-display text-sm font-semibold uppercase tracking-[0.22em]"
            style={{ color: "var(--ink-3)" }}
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-10 pr-10">
                <span>Machine Learning</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Natural Language Processing</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Data Structures</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Web Engineering</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Cloud &amp; AI Foundations</span>
                <span style={{ color: "var(--accent)" }}>•</span>
              </div>
            ))}
          </div>
        </div>

        {/* Projects (exact resume order + full bullet points + live demos) */}
        <section id="projects" className="mx-auto max-w-[1360px] px-5 py-24 sm:px-8 md:px-12 md:py-28">
          <div className="reveal mb-14 flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Projects
            </h2>
            <span className="font-mono-meta text-xs" style={{ color: "var(--ink-3)" }}>
              03 featured
            </span>
          </div>

          <div>
            {FEATURED_PROJECTS.map((project) => (
              <article
                key={project.id}
                onPointerMove={handleRowSpotlight}
                className="work-row reveal group px-2 py-9 sm:px-5 sm:py-11"
              >
                <div className="grid gap-6 lg:grid-cols-[72px_minmax(0,0.95fr)_minmax(0,1.2fr)_auto] lg:items-start lg:gap-10">
                  <span className="font-mono-meta text-xs" style={{ color: "var(--accent)" }}>
                    {project.id}
                  </span>

                  <div>
                    <h3 className="font-display text-2xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-[27px]">
                      {project.title}
                    </h3>
                    <p
                      className="mt-2 font-mono-meta text-[11px] uppercase tracking-wider"
                      style={{ color: "var(--ink-3)" }}
                    >
                      {project.period}
                    </p>
                  </div>

                  <div>
                    <ul className="space-y-2 text-[14.5px] leading-relaxed" style={{ color: "var(--ink-2)" }}>
                      {project.bullets.map((line) => (
                        <li key={line} className="flex gap-2.5">
                          <span className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }}>—</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 font-mono-meta text-[11px]" style={{ color: "var(--ink-3)" }}>
                      {project.stack}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <div className="flex items-center gap-3 pt-1">
                      {project.demo && (
                        <button
                          type="button"
                          onClick={() => setActiveDemo(project.demo ?? null)}
                          className="ink-link text-xs font-medium"
                          style={{ color: "var(--accent)" }}
                        >
                          <Play className="h-3 w-3 fill-current" /> Try demo
                        </button>
                      )}
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="ink-link text-xs"
                      >
                        GitHub
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="reveal mt-12 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {MORE_PROJECTS.map((item) => (
              <a
                key={item.title}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between border-b py-3 transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: "var(--line)" }}
              >
                <div>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="mt-0.5 font-mono-meta text-[10.5px]" style={{ color: "var(--ink-3)" }}>
                    {item.type}
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  style={{ color: "var(--ink-3)" }}
                />
              </a>
            ))}
          </div>
        </section>

        {/* Training (full resume section) */}
        <section
          id="training"
          className="border-t py-20 md:py-24"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-12">
            <div className="reveal grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-start">
              <div>
                <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Training
                </h2>
                <p className="mt-3 font-mono-meta text-xs" style={{ color: "var(--accent)" }}>
                  {TRAINING.period}
                </p>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold tracking-tight">
                  {TRAINING.title}
                </h3>
                <p className="mt-1.5 text-sm" style={{ color: "var(--ink-2)" }}>
                  {TRAINING.org}
                </p>
                <ul className="mt-5 space-y-2.5 text-[15px] leading-relaxed" style={{ color: "var(--ink-2)" }}>
                  {TRAINING.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <span className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }}>—</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={TRAINING.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-link mt-6 font-mono-meta text-xs uppercase tracking-wider"
                >
                  View certificate PDF <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Technical Skills & Certifications (all resume entries!) */}
        <section
          id="credentials"
          className="border-t py-20 md:py-28"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto grid max-w-[1360px] gap-16 px-5 sm:px-8 md:px-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
            {/* Technical Skills — exact 5 resume groups */}
            <div className="reveal">
              <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Technical Skills
              </h2>

              <div className="mt-10 border-t" style={{ borderColor: "var(--line)" }}>
                {SKILL_GROUPS.map((group) => (
                  <div
                    key={group.label}
                    className="border-b py-4"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div
                      className="font-mono-meta text-[11px] uppercase tracking-[0.14em]"
                      style={{ color: "var(--accent)" }}
                    >
                      {group.label}
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed" style={{ color: "var(--ink)" }}>
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications — ALL 6 resume certs shown by default */}
            <div className="reveal">
              <div
                className="flex items-baseline justify-between gap-4 border-b pb-4"
                style={{ borderColor: "var(--line)" }}
              >
                <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Certifications
                </h2>
                <button
                  type="button"
                  onClick={() => setShowExtraCerts((v) => !v)}
                  className="ink-link shrink-0 font-mono-meta text-[11px] uppercase tracking-wider"
                >
                  {showExtraCerts ? "Resume only" : `+${extraCount} more`}
                </button>
              </div>

              <div>
                {visibleCerts.map((cert) => (
                  <a
                    key={cert.title}
                    href={cert.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 border-b py-4 transition-colors hover:border-[var(--line-strong)]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div>
                      <div className="text-sm font-medium transition-colors group-hover:text-[var(--accent)] sm:text-[15px]">
                        {cert.title}
                      </div>
                      <div className="mt-0.5 text-xs" style={{ color: "var(--ink-3)" }}>
                        {cert.issuer}
                      </div>
                    </div>
                    <div
                      className="flex shrink-0 items-center gap-2 font-mono-meta text-xs"
                      style={{ color: "var(--ink-3)" }}
                    >
                      <span>{cert.date}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Education (ALL 3 resume entries with exact scores, dates & locations) */}
        <section
          id="education"
          className="border-t py-20 md:py-24"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-12">
            <div className="reveal mb-10 flex items-end justify-between gap-4">
              <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Education
              </h2>
            </div>

            <div className="reveal">
              {EDUCATION.map((edu) => (
                <div
                  key={edu.school + edu.degree}
                  onPointerMove={handleRowSpotlight}
                  className="work-row grid gap-2 px-2 py-7 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6 sm:px-4"
                >
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                      {edu.school}
                    </h3>
                    <p className="mt-1 text-sm" style={{ color: "var(--ink-2)" }}>
                      {edu.degree}
                    </p>
                  </div>
                  <div className="font-mono-meta text-xs sm:text-sm" style={{ color: "var(--ink)" }}>
                    {edu.score}
                  </div>
                  <div className="text-left font-mono-meta text-xs sm:text-right" style={{ color: "var(--ink-3)" }}>
                    <div>{edu.period}</div>
                    <div className="mt-1">{edu.location}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dramatic Minimal Contact Finale */}
        <section
          id="contact"
          className="border-t py-24 md:py-32"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-12">
            <div className="reveal">
              <p
                className="font-mono-meta text-xs uppercase tracking-[0.16em]"
                style={{ color: "var(--ink-3)" }}
              >
                {PROFILE.location} · {PROFILE.phone}
              </p>
              <Magnetic strength={0.08}>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="group mt-5 block text-left"
                >
                  <span className="font-display block text-[clamp(3.4rem,10vw,8.8rem)] font-extrabold leading-[0.9] tracking-[-0.045em] transition-colors duration-300 group-hover:text-[var(--accent)]">
                    Let&apos;s talk.
                  </span>
                  <span
                    className="mt-5 inline-flex items-center gap-2.5 text-base transition-colors group-hover:text-[var(--ink)] sm:text-xl"
                    style={{ color: "var(--ink-2)" }}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" style={{ color: "var(--ok)" }} />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied ? "Copied to clipboard" : PROFILE.email}
                  </span>
                </button>
              </Magnetic>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-7" style={{ borderColor: "var(--line)" }}>
        <div
          className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-5 text-xs sm:flex-row sm:items-center sm:px-8 md:px-12"
          style={{ color: "var(--ink-3)" }}
        >
          <span>© {new Date().getFullYear()} Abhishek Kumar</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="ink-link">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="ink-link">LinkedIn</a>
            <a href={PROFILE.phoneHref} className="ink-link">{PROFILE.phone}</a>
            <a href={PROFILE.resumePdf} download="Abhishek_Kumar_CV.pdf" className="ink-link">Resume</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
