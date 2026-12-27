import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Download,
  GraduationCap,
  Moon,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { useCallback, useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { EngineerTerminal } from "./components/EngineerTerminal";
import { LatentCanvas } from "./components/LatentCanvas";
import { LiveModelSandbox } from "./components/LiveModelSandbox";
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

const PIPELINE_STEPS: Record<string, string[]> = {
  "Fake Profile Detection System": [
    "Public APIs",
    "10 Ratios",
    "5-Model CV",
    "RF · 0.9947 F1",
    "Streamlit + MV3",
  ],
  "Smart City Public Feedback Analysis": [
    "EN / Hinglish / HI",
    "Negation",
    "P1–P4 SLA",
    "NMF + Dupes",
    "LLM Briefing",
  ],
  "Law Guide India": [
    "Law Taxonomy",
    "10+ Categories",
    "Client Routing",
    "Accessible UI",
    "Vercel Edge",
  ],
};

const PROJECT_SPECS: Record<string, Array<{ label: string; value: string }>> = {
  "Fake Profile Detection System": [
    { label: "Metric", value: "0.9947 CV F1" },
    { label: "ROC-AUC", value: "0.9999" },
    { label: "Bias Audit", value: "−29.1% lang leak" },
    { label: "Tests", value: "14/14 pytest" },
  ],
  "Smart City Public Feedback Analysis": [
    { label: "Languages", value: "EN · Hinglish · HI" },
    { label: "Triage", value: "8 depts · P1–P4" },
    { label: "Modeling", value: "TF-IDF + NMF" },
    { label: "Tests", value: "12/12 pytest" },
  ],
  "Law Guide India": [
    { label: "Coverage", value: "10+ law domains" },
    { label: "Runtime", value: "100% client-side" },
    { label: "Host", value: "Vercel Edge" },
    { label: "Latency", value: "Zero backend" },
  ],
};

const HERO_METRICS = [
  { value: "03", label: "Live Deployed Apps" },
  { value: "26/26", label: "Automated CI Tests" },
  { value: "250", label: "Tree Offline JS RF" },
  { value: "10", label: "Verified Credentials" },
];

const TICKER_ITEMS = [
  "Python",
  "scikit-learn",
  "TF-IDF & NMF",
  "Explainable AI",
  "Chrome MV3",
  "TypeScript",
  "React",
  "Streamlit",
  "Gemini / OpenAI APIs",
  "pytest & CI",
  "Vercel Edge",
  "SQL / MySQL",
  "C++ & DSA",
];

const CERT_TABS: Array<"All" | CertCategory> = [
  "All",
  "Oracle & Cloud",
  "AI & Algorithms",
  "Networking & Web",
];

function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    const next: "dark" | "light" = saved === "light" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("portfolio-theme", next);
      document.documentElement.setAttribute("data-theme", next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "dark" ? "#0c1015" : "#f4f1ea");
      return next;
    });
  }, []);

  return { theme, toggle };
}

function useIstClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(new Date()),
        );
      } catch {
        setTime("");
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return progress;
}

export function App() {
  const { theme, toggle } = useTheme();
  const istTime = useIstClock();
  const scrollPct = useScrollProgress();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [copied, setCopied] = useState(false);
  const [certTab, setCertTab] = useState<"All" | CertCategory>("All");

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (inField || e.metaKey || e.ctrlKey || e.altKey || cmdOpen) return;
      if (e.key.toLowerCase() === "t") {
        toggle();
      } else if (["1", "2", "3"].includes(e.key)) {
        document.getElementById(`project-${e.key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen, toggle]);

  const handleSpotlightMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>(".bento-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const filteredCerts =
    certTab === "All"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === certTab);

  const [proj1, proj2, proj3] = FEATURED_PROJECTS;

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      onPointerMove={handleSpotlightMove}
    >
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onToggleTheme={toggle}
        onCopyEmail={copyEmail}
        onToggleFx={() => setFxEnabled((v) => !v)}
        fxEnabled={fxEnabled}
        emailCopied={copied}
        theme={theme}
      />

      {/* Sticky Full-Width Engineering Header */}
      <header
        className="sticky top-0 z-40 w-full border-b backdrop-blur-md"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--glass)",
        }}
      >
        {/* Amber Scroll Progress Rail */}
        <div
          className="h-[2px] transition-[width] duration-75"
          style={{
            width: `${scrollPct}%`,
            backgroundColor: "var(--accent)",
          }}
        />

        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 md:px-10 lg:px-14">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md font-mono-tech text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
                border: "1px solid var(--accent-border)",
              }}
            >
              AK
            </span>
            <span className="font-display text-sm font-semibold tracking-tight sm:text-[15px]">
              Abhishek Kumar
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-[13px] font-medium md:flex">
            <a href="#lab" className="nav-link">Live Lab</a>
            <a href="#work" className="nav-link">Systems</a>
            <a href="#certifications" className="nav-link">Credentials</a>
            <a href="#background" className="nav-link">Background</a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setFxEnabled((v) => !v)}
              title="Toggle interactive neural canvas"
              aria-label="Toggle canvas effects"
              className="btn-outline hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono-tech text-[10.5px] sm:inline-flex"
            >
              <Sparkles
                className="h-3 w-3"
                style={{ color: fxEnabled ? "var(--accent)" : "var(--text-muted)" }}
              />
              <span>{fxEnabled ? "FX ON" : "FX OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette"
              className="btn-outline inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 font-mono-tech text-[11px]"
            >
              <Search className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              <span className="hidden sm:inline">Search</span>
              <kbd
                className="hidden rounded px-1 text-[10px] sm:inline"
                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggle}
              aria-label="Switch color theme"
              title={theme === "dark" ? "Switch to Drafting Vellum (Light)" : "Switch to Carbon Amber (Dark)"}
              className="btn-outline inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-mono-tech text-[10.5px]"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span className="hidden lg:inline">Vellum</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span className="hidden lg:inline">Carbon</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="w-full">
        {/* Full-Bleed Interactive Neural Hero */}
        <section className="blueprint-grid relative w-full overflow-hidden border-b" style={{ borderColor: "var(--border)" }}>
          <LatentCanvas enabled={fxEnabled} theme={theme} />

          {/* Soft vignette so typography stays ultra crisp */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 75% 75% at 50% 45%, transparent 25%, var(--bg) 96%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-14 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,360px)] lg:gap-14">
              {/* Hero Left */}
              <div className="min-w-0">
                <div
                  className="enter inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border px-3 py-1 font-mono-tech text-[11px]"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "color-mix(in srgb, var(--surface) 88%, transparent)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span
                    className="live-dot h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--signal)" }}
                  />
                  <span>Jalandhar, IN</span>
                  {istTime && (
                    <>
                      <span style={{ color: "var(--border-strong)" }}>·</span>
                      <span style={{ color: "var(--text)" }}>{istTime} IST</span>
                    </>
                  )}
                  <span className="hidden sm:inline" style={{ color: "var(--border-strong)" }}>·</span>
                  <span className="hidden sm:inline" style={{ color: "var(--accent)" }}>
                    click canvas for pulse
                  </span>
                </div>

                <h1 className="enter font-display mt-6 text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
                  Abhishek Kumar
                  <span className="mt-1 block font-medium leading-[1.02]">
                    AI &amp; ML{" "}
                    <span
                      className="font-serif-accent text-[clamp(3rem,6.8vw,6rem)] font-normal italic tracking-normal"
                      style={{ color: "var(--accent)" }}
                    >
                      Engineer
                    </span>
                  </span>
                </h1>

                <p
                  className="enter-2 mt-5 max-w-2xl text-[15px] leading-[1.68] sm:text-[17px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Building deployed machine learning and NLP software that survives real users —
                  bias-audited models, explainable interfaces, offline browser extensions, and
                  tested full-stack systems.
                </p>

                <div className="enter-3 mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="btn-accent inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span className="sm:hidden">{copied ? "Copied!" : "Copy Email"}</span>
                    <span className="hidden sm:inline">{copied ? "Email copied" : PROFILE.email}</span>
                  </button>

                  <a
                    href={PROFILE.resumePdf}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[13px] font-medium"
                  >
                    <Download className="h-4 w-4" style={{ color: "var(--accent)" }} />
                    <span>Resume</span>
                  </a>

                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline inline-flex items-center gap-1 rounded-lg px-3.5 py-2.5 text-[13px] font-medium"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline inline-flex items-center gap-1 rounded-lg px-3.5 py-2.5 text-[13px] font-medium"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
                  </a>
                </div>

                {/* Compact Engineering Telemetry Strip */}
                <div className="enter-3 mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {HERO_METRICS.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border px-3.5 py-3 backdrop-blur-sm"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "color-mix(in srgb, var(--surface) 82%, transparent)",
                      }}
                    >
                      <div className="font-mono-tech text-xl font-semibold tracking-tight sm:text-2xl" style={{ color: "var(--text)" }}>
                        {m.value}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Right: Blueprint Portrait Frame */}
              <div className="enter-2 mx-auto w-full max-w-[300px] sm:max-w-[330px] lg:mx-0 lg:max-w-none">
                <div
                  className="bento-card relative rounded-2xl p-3"
                  style={{ backgroundColor: "color-mix(in srgb, var(--surface) 92%, transparent)" }}
                >
                  <span className="corner-tick left-2 top-2 border-l-2 border-t-2" />
                  <span className="corner-tick right-2 top-2 border-r-2 border-t-2" />
                  <span className="corner-tick bottom-2 left-2 border-b-2 border-l-2" />
                  <span className="corner-tick bottom-2 right-2 border-b-2 border-r-2" />

                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)" }}>
                    <img
                      src={PROFILE.photo}
                      alt="Abhishek Kumar — AI & ML Engineer"
                      className="h-full w-full object-cover object-top grayscale transition-[filter,transform] duration-500 hover:scale-[1.02] hover:grayscale-0"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(12,16,21,0.72), transparent)",
                      }}
                    />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono-tech text-[10px] text-white/90">
                      <span>SPEC // AK-2026</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        ONLINE
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 px-1 font-mono-tech text-[10.5px]">
                    <span style={{ color: "var(--text-secondary)" }}>B.Tech CSE · AI &amp; ML</span>
                    <span style={{ color: "var(--accent)" }}>LPU · 2023–27</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Subtle Engineering Ticker */}
        <div
          className="w-full overflow-hidden border-b py-3"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="marquee-track font-mono-tech text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-6 px-4">
                <span>{item}</span>
                <span style={{ color: "var(--accent)" }}>◆</span>
              </span>
            ))}
          </div>
        </div>

        {/* Full-Width Interactive Lab + Terminal Bento */}
        <section
          id="lab"
          className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-14"
        >
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
            <div className="min-w-0">
              <LiveModelSandbox />
            </div>
            <div id="terminal" className="min-w-0">
              <EngineerTerminal onToggleTheme={toggle} onCopyEmail={copyEmail} />
            </div>
          </div>
        </section>

        {/* Full-Width Spotlight Bento Showcase */}
        <section
          id="work"
          className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 md:px-10 lg:px-14"
        >
          <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                01–03 · Flagship Systems
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                Selected Engineering Work
              </h2>
            </div>
            <span className="font-mono-tech text-[11px]" style={{ color: "var(--text-muted)" }}>
              Press 1–3 to jump · Live deployments verified
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {[proj1, proj2].map((proj, idx) => {
              const specs = PROJECT_SPECS[proj.title] ?? [];
              const pipeline = PIPELINE_STEPS[proj.title] ?? [];
              return (
                <article
                  key={proj.title}
                  id={`project-${idx + 1}`}
                  className="bento-card flex flex-col justify-between rounded-2xl p-5 sm:p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10.5px]">
                          <span style={{ color: "var(--accent)" }}>0{idx + 1}</span>
                          <span style={{ color: "var(--border-strong)" }}>//</span>
                          <span style={{ color: "var(--text-muted)" }}>{proj.category}</span>
                        </div>
                        <h3 className="font-display mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                          {proj.title}
                        </h3>
                      </div>
                      <span
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px]"
                        style={{
                          borderColor: "var(--border-strong)",
                          color: "var(--signal)",
                          backgroundColor: "var(--bg-elevated)",
                        }}
                      >
                        <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--signal)" }} />
                        LIVE
                      </span>
                    </div>

                    <p className="mt-3.5 text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {proj.summary}
                    </p>

                    {/* 4-cell spec matrix */}
                    <div
                      className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border sm:grid-cols-4"
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--border)" }}
                    >
                      {specs.map((spec) => (
                        <div key={spec.label} className="px-3 py-2.5" style={{ backgroundColor: "var(--bg-elevated)" }}>
                          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                            {spec.label}
                          </div>
                          <div className="mt-0.5 font-mono-tech text-[11px] font-medium" style={{ color: "var(--text)" }}>
                            {spec.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Responsive Pipeline Strip */}
                    <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                      {pipeline.map((step, i) => (
                        <div key={step} className="flex shrink-0 items-center gap-1.5">
                          <span
                            className="rounded-md border px-2 py-1 font-mono-tech text-[10px]"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--surface-subtle)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {step}
                          </span>
                          {i < pipeline.length - 1 && (
                            <span className="font-mono-tech text-[10px]" style={{ color: "var(--accent)" }}>
                              →
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <ul className="mt-5 space-y-2 text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {proj.highlights.map((h) => (
                        <li key={h} className="flex gap-2.5">
                          <span style={{ color: "var(--accent)" }}>›</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
                    <div className="flex flex-wrap gap-2">
                      {proj.live && (
                        <a
                          href={proj.live}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                        >
                          <span>Live App</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
                      >
                        <span>Source Code</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <span className="font-mono-tech text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {proj.tags.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                </article>
              );
            })}

            {/* Full-Width Card 03 */}
            <article
              id="project-3"
              className="bento-card rounded-2xl p-5 sm:p-7 lg:col-span-2"
            >
              <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10.5px]">
                    <span style={{ color: "var(--accent)" }}>03</span>
                    <span style={{ color: "var(--border-strong)" }}>//</span>
                    <span style={{ color: "var(--text-muted)" }}>{proj3.category}</span>
                    <span
                      className="ml-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px]"
                      style={{ borderColor: "var(--border-strong)", color: "var(--signal)" }}
                    >
                      <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--signal)" }} />
                      LIVE
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                    {proj3.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {proj3.summary}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {proj3.live && (
                      <a
                        href={proj3.live}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-accent inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        <span>Live Vercel App</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={proj3.github}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
                    >
                      <span>Source Code</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="space-y-4">
                  <div
                    className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--border)" }}
                  >
                    {(PROJECT_SPECS[proj3.title] ?? []).map((spec) => (
                      <div key={spec.label} className="px-3.5 py-2.5" style={{ backgroundColor: "var(--bg-elevated)" }}>
                        <div className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                          {spec.label}
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[11px] font-medium">
                          {spec.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(PIPELINE_STEPS[proj3.title] ?? []).map((step, i, arr) => (
                      <div key={step} className="flex shrink-0 items-center gap-1.5">
                        <span
                          className="rounded-md border px-2 py-1 font-mono-tech text-[10px]"
                          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-subtle)", color: "var(--text-secondary)" }}
                        >
                          {step}
                        </span>
                        {i < arr.length - 1 && (
                          <span className="font-mono-tech text-[10px]" style={{ color: "var(--accent)" }}>→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* 4-Column Responsive Archive */}
          <div className="mt-10">
            <div className="mb-4 font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              More Builds &amp; Experiments
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MORE_PROJECTS.map((item) => (
                <a
                  key={item.title}
                  href={item.live || item.github}
                  target="_blank"
                  rel="noreferrer"
                  className="bento-card flex flex-col justify-between rounded-xl p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-[15px] font-semibold leading-snug">
                        {item.title}
                      </h4>
                      <ArrowUpRight className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                    </div>
                    <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {item.note}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded border px-2 py-0.5 font-mono-tech text-[9.5px]"
                        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Full-Width Verified Certifications Ledger */}
        <section
          id="certifications"
          className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-14"
        >
          <div className="bento-card rounded-2xl p-5 sm:p-7">
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  <Award className="h-3.5 w-3.5" />
                  <span>Verified Credentials</span>
                </div>
                <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Certifications ({CERTIFICATIONS.length})
                </h2>
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 md:overflow-visible md:pb-0">
                {CERT_TABS.map((tab) => {
                  const active = certTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setCertTab(tab)}
                      className="shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 font-mono-tech text-[11px] font-medium transition-colors"
                      style={{
                        backgroundColor: active ? "var(--accent)" : "var(--bg-elevated)",
                        color: active ? "var(--accent-text)" : "var(--text-secondary)",
                        border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t" style={{ borderColor: "var(--border)" }}>
              {filteredCerts.map((cert) => (
                <div
                  key={cert.title}
                  className="ledger-row grid grid-cols-1 gap-2 px-1 py-3.5 sm:grid-cols-[96px_1fr_auto] sm:items-center sm:gap-4"
                >
                  <span className="hidden font-mono-tech text-[11px] sm:block" style={{ color: "var(--text-muted)" }}>
                    {cert.date}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium leading-snug sm:text-[14px]">
                      {cert.title}
                    </div>
                    <div className="mt-0.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
                      {cert.issuer}
                      <span className="sm:hidden"> · {cert.date}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono-tech text-[11px]">
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium hover:underline"
                        style={{ color: "var(--accent)" }}
                      >
                        Verify <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                    {cert.pdfUrl && (
                      <a
                        href={cert.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 hover:underline"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        PDF <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Background, Training & Stack Bento */}
        <section
          id="background"
          className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-4 sm:px-6 md:px-10 lg:px-14"
        >
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Education */}
            <div className="bento-card rounded-2xl p-5 sm:p-7 lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Education</span>
              </div>
              <div className="mt-5 space-y-5">
                {EDUCATION.map((edu) => (
                  <div key={edu.school + edu.degree} className="border-b pb-4 last:border-b-0 last:pb-0" style={{ borderColor: "var(--border)" }}>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h3 className="font-display text-[15px] font-semibold leading-snug">
                        {edu.school}
                      </h3>
                      <span className="shrink-0 whitespace-nowrap font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                      {edu.degree} · <span className="whitespace-nowrap font-mono-tech text-[12px]" style={{ color: "var(--accent)" }}>{edu.score}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Stack */}
            <div className="bento-card rounded-2xl p-5 sm:p-7 lg:col-span-7">
              <div className="font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Engineering Stack
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.title}>
                    <h3 className="font-mono-tech mb-2.5 text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {group.title}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-md border px-2.5 py-1 font-mono-tech text-[11px]"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: "var(--bg-elevated)",
                            color: "var(--text)",
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Training & Leadership */}
            <div className="bento-card rounded-2xl p-5 sm:p-7 lg:col-span-7">
              <div className="font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Training &amp; Leadership
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}>
                  <div className="font-mono-tech text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {TRAINING.period}
                  </div>
                  <h3 className="font-display mt-1 text-[15px] font-semibold">
                    {TRAINING.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {TRAINING.org}
                  </p>
                  <a
                    href={TRAINING.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-mono-tech text-[11px] font-medium hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    Certificate PDF <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <div className="space-y-3">
                  {ACHIEVEMENTS.map((ach) => (
                    <div
                      key={ach.title}
                      className="rounded-xl border p-4"
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[14px] font-semibold">{ach.title}</h3>
                        <span className="shrink-0 font-mono-tech text-[10px]" style={{ color: "var(--text-muted)" }}>
                          {ach.period}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {ach.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Contact Callout */}
            <div className="bento-card flex flex-col justify-between rounded-2xl p-5 sm:p-7 lg:col-span-5">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  Contact
                </div>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight">
                  Let&apos;s build something that actually ships.
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  Email or phone works best. Press{" "}
                  <kbd
                    className="rounded border px-1.5 py-0.5 font-mono-tech text-[10.5px]"
                    style={{ borderColor: "var(--border-strong)", color: "var(--text)" }}
                  >
                    ⌘K
                  </kbd>{" "}
                  for quick actions or{" "}
                  <kbd
                    className="rounded border px-1.5 py-0.5 font-mono-tech text-[10.5px]"
                    style={{ borderColor: "var(--border-strong)", color: "var(--text)" }}
                  >
                    T
                  </kbd>{" "}
                  to toggle Carbon / Vellum.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="btn-accent inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied!" : "Copy Email"}</span>
                </button>
                <a
                  href={PROFILE.phoneHref}
                  className="btn-outline inline-flex items-center rounded-lg px-3.5 py-2.5 font-mono-tech text-xs"
                >
                  {PROFILE.phone}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Full-Width Footer */}
      <footer className="w-full border-t py-8" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}>
        <div
          className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-3 px-4 font-mono-tech text-[11px] sm:flex-row sm:items-center sm:px-6 md:px-10 lg:px-14"
          style={{ color: "var(--text-muted)" }}
        >
          <span>
            © 2026 Abhishek Kumar
            <span className="hidden sm:inline"> · Carbon Amber &amp; Drafting Vellum</span>
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="nav-link">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="nav-link">LinkedIn</a>
            <a href={PROFILE.resumePdf} target="_blank" rel="noreferrer" className="nav-link">Resume</a>
            <button type="button" onClick={() => setCmdOpen(true)} className="nav-link">⌘K</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
