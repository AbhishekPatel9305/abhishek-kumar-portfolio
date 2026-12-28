import { ArrowUpRight, Check, Copy, Play } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CustomCursor } from "./components/CustomCursor";
import { InteractiveField } from "./components/InteractiveField";
import { type DemoKind, LiveDemoModal } from "./components/LiveDemoModal";
import {
  CERTIFICATIONS,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
  PROFILE,
  STACK_LINE,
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
      { threshold: 0.12 },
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
  const [showAllCerts, setShowAllCerts] = useState(false);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  const visibleCerts = showAllCerts
    ? CERTIFICATIONS
    : CERTIFICATIONS.filter((c) => c.featured);

  return (
    <div className="relative min-h-screen w-full" style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}>
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />
      <LiveDemoModal demo={activeDemo} onClose={() => setActiveDemo(null)} />

      {/* Minimal sticky nav */}
      <header
        className="fixed inset-x-0 top-0 z-40 transition-colors"
        style={{ backgroundColor: "rgba(7, 7, 9, 0.72)", backdropFilter: "blur(12px)" }}
      >
        <div
          className="h-[2px] transition-[width] duration-75"
          style={{ width: `${scrollPct}%`, backgroundColor: "var(--accent)" }}
        />
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-4 sm:px-8 md:px-12">
          <a href="#top" className="font-display text-sm font-bold tracking-tight sm:text-[15px]">
            Abhishek<span style={{ color: "var(--accent)" }}>.</span>
          </a>

          <nav className="flex items-center gap-5 text-[13px] sm:gap-8">
            <a href="#work" className="ink-link hidden sm:inline-flex">Work</a>
            <a href="#about" className="ink-link hidden sm:inline-flex">About</a>
            <a href="#contact" className="ink-link hidden sm:inline-flex">Contact</a>
            <a
              href={PROFILE.resumePdf}
              download="Abhishek_Kumar_CV.pdf"
              className="rounded-full border px-4 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
              style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
            >
              Resume
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* Full-viewport interactive hero */}
        <section className="relative flex min-h-[100svh] w-full items-center overflow-hidden pt-20">
          <InteractiveField />

          {/* Soft vignette keeps typography razor-sharp */}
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
                  AI &amp; ML Engineer · {PROFILE.location}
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
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? "Email copied" : "Email me"}</span>
                  </button>

                  <a
                    href="#work"
                    className="inline-flex items-center gap-1.5 rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--accent)]"
                    style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                  >
                    See work
                  </a>

                  <div className="flex items-center gap-5 pl-2 text-sm">
                    <a href={PROFILE.github} target="_blank" rel="noreferrer" className="ink-link">
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="ink-link">
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Clean unlabelled portrait */}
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

        {/* Quiet kinetic craft strip */}
        <div
          className="overflow-hidden border-y py-4"
          style={{ borderColor: "var(--line)" }}
          aria-hidden="true"
        >
          <div className="marquee-track font-display text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--ink-3)" }}>
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-10 pr-10">
                <span>Applied ML</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Multilingual NLP</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>LLM Systems</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Chrome Extensions</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Web Engineering</span>
                <span style={{ color: "var(--accent)" }}>•</span>
                <span>Bias Auditing</span>
                <span style={{ color: "var(--accent)" }}>•</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Work — Dramatic Editorial Rows */}
        <section id="work" className="mx-auto max-w-[1360px] px-5 py-24 sm:px-8 md:px-12 md:py-32">
          <div className="reveal mb-14 flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Selected Work
            </h2>
            <span className="font-mono-meta text-xs" style={{ color: "var(--ink-3)" }}>
              03 projects
            </span>
          </div>

          <div>
            {FEATURED_PROJECTS.map((project) => (
              <article
                key={project.id}
                className="work-row reveal group px-2 py-9 sm:px-5 sm:py-11"
              >
                <div className="grid gap-6 lg:grid-cols-[72px_minmax(0,1fr)_minmax(0,1.05fr)_auto] lg:items-start lg:gap-10">
                  <span className="font-mono-meta text-xs" style={{ color: "var(--accent)" }}>
                    {project.id}
                  </span>

                  <div>
                    <h3 className="font-display text-2xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 font-mono-meta text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-3)" }}>
                      {project.category}
                    </p>
                  </div>

                  <div>
                    <p className="text-[15px] leading-relaxed" style={{ color: "var(--ink-2)" }}>
                      {project.summary}
                    </p>
                    <p className="mt-3 font-mono-meta text-[11px]" style={{ color: "var(--ink-3)" }}>
                      {project.stack}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90"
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
                        Code
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Quiet archive links */}
          <div className="reveal mt-14 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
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
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: "var(--ink-3)" }} />
              </a>
            ))}
          </div>
        </section>

        {/* Clean About, Stack & Top Credentials */}
        <section
          id="about"
          className="border-t py-24 md:py-32"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto grid max-w-[1360px] gap-16 px-5 sm:px-8 md:px-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="reveal">
              <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                About
              </h2>
              <p className="mt-6 max-w-md text-base leading-[1.75]" style={{ color: "var(--ink-2)" }}>
                I like shipping ML that actually leaves the notebook — fairness-audited
                models running offline in browsers, multilingual NLP pipelines that understand
                Hinglish and Hindi, and clean web interfaces people enjoy using.
              </p>
              <p className="mt-5 font-mono-meta text-xs" style={{ color: "var(--ink-3)" }}>
                {PROFILE.education}
              </p>

              <div className="mt-10 flex flex-wrap gap-x-4 gap-y-2 text-sm" style={{ color: "var(--ink-2)" }}>
                {STACK_LINE.map((skill) => (
                  <span key={skill} className="transition-colors hover:text-[var(--ink)]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="reveal">
              <div className="flex items-baseline justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--line)" }}>
                <h3 className="font-display text-xl font-bold tracking-tight">
                  Credentials
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllCerts((v) => !v)}
                  className="ink-link font-mono-meta text-[11px] uppercase tracking-wider"
                >
                  {showAllCerts ? "Show less" : `View all ${CERTIFICATIONS.length}`}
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
                    <div className="flex shrink-0 items-center gap-2 font-mono-meta text-xs" style={{ color: "var(--ink-3)" }}>
                      <span>{cert.year}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dramatic Minimal Contact Footer */}
        <section
          id="contact"
          className="border-t py-24 md:py-36"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 md:px-12">
            <div className="reveal">
              <p className="font-mono-meta text-xs uppercase tracking-[0.16em]" style={{ color: "var(--ink-3)" }}>
                Available for interesting ML &amp; software work
              </p>
              <button
                type="button"
                onClick={copyEmail}
                className="group mt-5 block text-left"
              >
                <span className="font-display block text-[clamp(3.4rem,10vw,8.8rem)] font-extrabold leading-[0.9] tracking-[-0.045em] transition-colors duration-300 group-hover:text-[var(--accent)]">
                  Let&apos;s talk.
                </span>
                <span className="mt-5 inline-flex items-center gap-2.5 text-base transition-colors group-hover:text-[var(--ink)] sm:text-xl" style={{ color: "var(--ink-2)" }}>
                  {copied ? <Check className="h-4 w-4" style={{ color: "var(--ok)" }} /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied to clipboard" : PROFILE.email}
                </span>
              </button>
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
